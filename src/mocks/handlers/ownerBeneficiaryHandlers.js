import { http, HttpResponse } from 'msw'
import { db, persist, randomId } from '../db'
import { jsonError, userFromRequest } from '../helpers'

const API = '*/api/v1/vaults'

function codeError(status, code, message) {
  return HttpResponse.json({ code, message }, { status })
}

function authorizeOwnerVault(request, vaultId) {
  const user = userFromRequest(request)
  if (!user) return { err: jsonError(401, 'Phiên đăng nhập đã hết hạn.') }
  if (!user.roles.includes('Owner')) {
    return { err: jsonError(403, 'Bạn không có quyền truy cập khu vực chủ sở hữu.') }
  }
  if (!vaultId) return { user }

  const vault = db().vaults.find((v) => v.id === vaultId && v.ownerId === user.id)
  if (!vault) return { err: codeError(404, 'NOT_FOUND', 'Không tìm thấy kho lưu trữ.') }
  return { user, vault }
}

function activeAllocationsForAsset(assetId) {
  return db().allocations.filter((a) => a.assetId === assetId && a.status === 'Active')
}

function toAllocationDto(alloc, usersById) {
  const ben = usersById.get(alloc.beneficiaryId)
  return {
    allocationId: alloc.allocationId,
    beneficiaryId: alloc.beneficiaryId,
    beneficiaryName: ben?.fullName || 'Người thụ hưởng',
    beneficiaryEmail: ben?.email || '',
    percentage: alloc.percentage,
    version: alloc.version || 'v1',
  }
}

function toAssetAllocationsDto(asset, usersById) {
  const active = activeAllocationsForAsset(asset.id)
  const totalPercentage = active.reduce((sum, a) => sum + a.percentage, 0)
  return {
    assetId: asset.id,
    assetName: asset.name,
    category: asset.category,
    totalPercentage,
    allocations: active.map((a) => toAllocationDto(a, usersById)),
  }
}

function resolveTargetBeneficiary(owner, email) {
  const cleanEmail = String(email || '').trim().toLowerCase()
  if (!cleanEmail) {
    return { err: jsonError(400, 'Vui lòng nhập email người thụ hưởng.') }
  }
  if (cleanEmail === owner.email.toLowerCase()) {
    return { err: codeError(422, 'CANNOT_ALLOCATE_TO_SELF', 'Bạn không thể tự chỉ định chính mình làm người thụ hưởng.') }
  }
  const target = db().users.find((u) => u.email.toLowerCase() === cleanEmail && u.status === 'Active')
  if (!target) {
    return {
      err: codeError(
        422,
        'BENEFICIARY_NOT_ELIGIBLE',
        'Email này chưa có tài khoản hoạt động hoặc không đủ điều kiện làm người thụ hưởng.',
      ),
    }
  }
  return { target }
}

function ensureBeneficiaryRole(target) {
  if (!target.roles.includes('Beneficiary')) {
    target.roles.push('Beneficiary')
  }
}

function nextVersion(current) {
  const num = Number(String(current || 'v1').replace(/^v/, '')) || 1
  return `v${num + 1}`
}

export const ownerBeneficiaryHandlers = [
  // GET /api/v1/vaults → VaultDtoPagedResult
  http.get(API, ({ request }) => {
    const { user, err } = authorizeOwnerVault(request)
    if (err) return err

    const url = new URL(request.url)
    const status = url.searchParams.get('Status') || url.searchParams.get('status') || ''
    const page = Math.max(1, Number(url.searchParams.get('Page') || url.searchParams.get('page') || 1))
    const pageSize = Math.max(1, Number(url.searchParams.get('PageSize') || url.searchParams.get('pageSize') || 50))

    const all = db().vaults
      .filter((v) => v.ownerId === user.id)
      .filter((v) => (status ? v.status === status : v.status !== 'Closed'))
      .map((v) => {
        const vaultAssets = db().assets.filter((a) => a.vaultId === v.id && a.status === 'Active')
        return {
          id: v.id,
          name: v.name,
          description: v.description,
          status: v.status,
          assetCount: vaultAssets.length,
          createdAt: v.createdAt,
          updatedAt: v.updatedAt,
          version: v.version,
        }
      })

    const start = (page - 1) * pageSize
    return HttpResponse.json({
      items: all.slice(start, start + pageSize),
      page,
      pageSize,
      totalCount: all.length,
    })
  }),

  // GET /api/v1/vaults/{vaultId}/allocations → VaultAllocationsDto
  http.get(`${API}/:vaultId/allocations`, ({ request, params }) => {
    const { vault, err } = authorizeOwnerVault(request, params.vaultId)
    if (err) return err

    const usersById = new Map(db().users.map((u) => [u.id, u]))
    const assets = db().assets
      .filter((a) => a.vaultId === vault.id && a.status === 'Active')
      .map((a) => toAssetAllocationsDto(a, usersById))

    return HttpResponse.json({
      vaultId: vault.id,
      assets,
    })
  }),

  // POST /api/v1/vaults/{vaultId}/assets/{assetId}/allocations → AllocationDto (201)
  http.post(`${API}/:vaultId/assets/:assetId/allocations`, async ({ request, params }) => {
    const { user, vault, err } = authorizeOwnerVault(request, params.vaultId)
    if (err) return err

    const asset = db().assets.find(
      (a) => a.id === params.assetId && a.vaultId === vault.id && a.status === 'Active',
    )
    if (!asset) return codeError(404, 'NOT_FOUND', 'Không tìm thấy tài sản trong kho.')

    const body = await request.json().catch(() => ({}))
    const { target, err: targetErr } = resolveTargetBeneficiary(user, body?.email)
    if (targetErr) return targetErr

    const percentage = Number(body?.percentage)
    if (!Number.isFinite(percentage) || percentage <= 0 || percentage > 100) {
      return codeError(400, 'VALIDATION_FAILED', 'Tỷ lệ phân bổ phải lớn hơn 0% và tối đa 100%.')
    }

    const activeForAsset = activeAllocationsForAsset(asset.id)
    if (activeForAsset.some((a) => a.beneficiaryId === target.id)) {
      return codeError(409, 'DUPLICATE_BENEFICIARY', 'Người thụ hưởng này đã được phân bổ cho tài sản này rồi.')
    }

    const currentSum = activeForAsset.reduce((s, a) => s + a.percentage, 0)
    if (currentSum + percentage > 100) {
      return codeError(422, 'ALLOCATION_EXCEEDS_100', 'Tổng tỷ lệ phân bổ cho tài sản này không được vượt quá 100%.')
    }

    const now = new Date().toISOString()
    ensureBeneficiaryRole(target)

    const allocation = {
      allocationId: `alloc-${randomId(8)}`,
      vaultId: vault.id,
      assetId: asset.id,
      beneficiaryId: target.id,
      percentage,
      status: 'Active',
      version: 'v1',
      createdAt: now,
      revokedAt: null,
    }
    db().allocations.push(allocation)
    asset.updatedAt = now
    persist()

    const usersById = new Map(db().users.map((u) => [u.id, u]))
    return HttpResponse.json(toAllocationDto(allocation, usersById), { status: 201 })
  }),

  // POST /api/v1/vaults/{vaultId}/beneficiary-allocations → VaultAllocationCreatedDto[] (201)
  http.post(`${API}/:vaultId/beneficiary-allocations`, async ({ request, params }) => {
    const { user, vault, err } = authorizeOwnerVault(request, params.vaultId)
    if (err) return err

    const body = await request.json().catch(() => ({}))
    const { target, err: targetErr } = resolveTargetBeneficiary(user, body?.email)
    if (targetErr) return targetErr

    const percentage = Number(body?.percentage)
    if (!Number.isFinite(percentage) || percentage <= 0 || percentage > 100) {
      return codeError(400, 'VALIDATION_FAILED', 'Tỷ lệ phân bổ phải lớn hơn 0% và tối đa 100%.')
    }

    const vaultAssets = db().assets.filter((a) => a.vaultId === vault.id && a.status === 'Active')
    if (vaultAssets.length === 0) {
      return codeError(422, 'VAULT_HAS_NO_ASSETS', 'Kho lưu trữ hiện chưa có tài sản hoạt động nào để phân bổ.')
    }

    const assetsWithRoom = vaultAssets.filter((asset) => {
      const used = activeAllocationsForAsset(asset.id).reduce((s, a) => s + a.percentage, 0)
      return used + percentage <= 100
    })

    if (assetsWithRoom.length === 0) {
      return codeError(
        422,
        'ALLOCATION_EXCEEDS_100',
        'Không có tài sản nào trong kho còn đủ phần trăm trống cho tỷ lệ đã nhập.',
      )
    }

    const eligibleAssets = assetsWithRoom.filter(
      (asset) => !activeAllocationsForAsset(asset.id).some((a) => a.beneficiaryId === target.id),
    )

    if (eligibleAssets.length === 0) {
      return codeError(409, 'DUPLICATE_BENEFICIARY', 'Người thụ hưởng này đã được phân bổ cho các tài sản khả dụng.')
    }

    const now = new Date().toISOString()
    ensureBeneficiaryRole(target)
    const usersById = new Map(db().users.map((u) => [u.id, u]))
    const created = []

    for (const asset of eligibleAssets) {
      const allocation = {
        allocationId: `alloc-${randomId(8)}`,
        vaultId: vault.id,
        assetId: asset.id,
        beneficiaryId: target.id,
        percentage,
        status: 'Active',
        version: 'v1',
        createdAt: now,
        revokedAt: null,
      }
      db().allocations.push(allocation)
      asset.updatedAt = now
      created.push({
        assetId: asset.id,
        assetName: asset.name,
        allocation: toAllocationDto(allocation, usersById),
      })
    }
    persist()

    return HttpResponse.json(created, { status: 201 })
  }),

  // PUT /api/v1/vaults/{vaultId}/allocations/{allocationId} → AllocationDto (200)
  http.put(`${API}/:vaultId/allocations/:allocationId`, async ({ request, params }) => {
    const { vault, err } = authorizeOwnerVault(request, params.vaultId)
    if (err) return err

    const alloc = db().allocations.find(
      (a) =>
        String(a.allocationId) === String(params.allocationId) &&
        a.vaultId === vault.id &&
        a.status === 'Active',
    )
    if (!alloc) return codeError(404, 'NOT_FOUND', 'Không tìm thấy lượt phân bổ cần cập nhật.')

    const body = await request.json().catch(() => ({}))
    if (body?.version && alloc.version && body.version !== alloc.version) {
      return codeError(409, 'CONCURRENCY_CONFLICT', 'Dữ liệu vừa được cập nhật ở nơi khác. Vui lòng tải lại và thử lại.')
    }

    const percentage = Number(body?.percentage)
    if (!Number.isFinite(percentage) || percentage <= 0 || percentage > 100) {
      return codeError(400, 'VALIDATION_FAILED', 'Tỷ lệ phân bổ phải lớn hơn 0% và tối đa 100%.')
    }

    const otherSum = activeAllocationsForAsset(alloc.assetId)
      .filter((a) => a.allocationId !== alloc.allocationId)
      .reduce((sum, a) => sum + a.percentage, 0)

    if (otherSum + percentage > 100) {
      return codeError(422, 'ALLOCATION_EXCEEDS_100', 'Tổng tỷ lệ phân bổ cho tài sản này không được vượt quá 100%.')
    }

    alloc.percentage = percentage
    alloc.version = nextVersion(alloc.version)
    persist()

    const usersById = new Map(db().users.map((u) => [u.id, u]))
    return HttpResponse.json(toAllocationDto(alloc, usersById))
  }),

  // DELETE /api/v1/vaults/{vaultId}/allocations/{allocationId} → 204
  http.delete(`${API}/:vaultId/allocations/:allocationId`, ({ request, params }) => {
    const { vault, err } = authorizeOwnerVault(request, params.vaultId)
    if (err) return err

    const alloc = db().allocations.find(
      (a) =>
        String(a.allocationId) === String(params.allocationId) &&
        a.vaultId === vault.id &&
        a.status === 'Active',
    )
    if (!alloc) return codeError(404, 'NOT_FOUND', 'Không tìm thấy lượt phân bổ cần thu hồi.')

    alloc.status = 'Revoked'
    alloc.revokedAt = new Date().toISOString()
    persist()
    return new HttpResponse(null, { status: 204 })
  }),
]
