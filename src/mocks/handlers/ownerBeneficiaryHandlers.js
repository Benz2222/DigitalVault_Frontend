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

  const vault = db().vaults.find((v) => v.vaultId === vaultId && v.ownerId === user.id)
  if (!vault) return { err: jsonError(404, 'Không tìm thấy kho lưu trữ.') }
  return { user, vault }
}

function activeAllocationsForAsset(assetId) {
  return db().allocations.filter((a) => a.assetId === assetId && a.status === 'Active')
}

function buildAssetDto(asset) {
  const usersById = new Map(db().users.map((u) => [u.id, u]))
  const activeAllocs = activeAllocationsForAsset(asset.assetId)
  const allocatedPercentage = activeAllocs.reduce((sum, a) => sum + a.percentage, 0)
  return {
    assetId: asset.assetId,
    vaultId: asset.vaultId,
    name: asset.name,
    category: asset.category,
    status: asset.status,
    updatedAt: asset.updatedAt,
    allocatedPercentage,
    remainingPercentage: Math.max(0, 100 - allocatedPercentage),
    allocations: activeAllocs.map((a) => {
      const ben = usersById.get(a.beneficiaryId)
      return {
        allocationId: a.allocationId,
        beneficiaryId: a.beneficiaryId,
        beneficiaryName: ben?.fullName || 'Người thụ hưởng',
        beneficiaryEmail: ben?.email || '',
        percentage: a.percentage,
        note: a.note || '',
        status: a.status,
        createdAt: a.createdAt,
      }
    }),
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

export const ownerBeneficiaryHandlers = [
  http.get(API, ({ request }) => {
    const { user, err } = authorizeOwnerVault(request)
    if (err) return err

    const vaults = db().vaults
      .filter((v) => v.ownerId === user.id)
      .map((v) => {
        const vaultAssets = db().assets.filter((a) => a.vaultId === v.vaultId && a.status === 'Active')
        const fullAssets = vaultAssets.filter(
          (a) => activeAllocationsForAsset(a.assetId).reduce((s, x) => s + x.percentage, 0) === 100,
        ).length
        return {
          ...v,
          assetCount: vaultAssets.length,
          completedAssetCount: fullAssets,
        }
      })
    return HttpResponse.json({ items: vaults })
  }),

  http.get(`${API}/:vaultId/assets`, ({ request, params }) => {
    const { vault, err } = authorizeOwnerVault(request, params.vaultId)
    if (err) return err

    const items = db().assets
      .filter((a) => a.vaultId === vault.vaultId && a.status === 'Active')
      .map(buildAssetDto)

    return HttpResponse.json({ items })
  }),

  http.get(`${API}/:vaultId/beneficiaries`, ({ request, params }) => {
    const { vault, err } = authorizeOwnerVault(request, params.vaultId)
    if (err) return err

    const usersById = new Map(db().users.map((u) => [u.id, u]))
    const assetsById = new Map(db().assets.map((a) => [a.assetId, a]))
    const vaultAllocs = db().allocations.filter((a) => a.vaultId === vault.vaultId)

    const grouped = new Map()
    for (const alloc of vaultAllocs) {
      const targetUser = usersById.get(alloc.beneficiaryId)
      if (!targetUser) continue
      if (!grouped.has(alloc.beneficiaryId)) {
        grouped.set(alloc.beneficiaryId, {
          beneficiaryId: alloc.beneficiaryId,
          fullName: targetUser.fullName,
          email: targetUser.email,
          accountStatus: targetUser.status,
          activeAllocations: [],
          revokedAllocations: [],
        })
      }
      const entry = grouped.get(alloc.beneficiaryId)
      const asset = assetsById.get(alloc.assetId)
      const detail = {
        allocationId: alloc.allocationId,
        assetId: alloc.assetId,
        assetName: asset?.name || 'Tài sản',
        assetCategory: asset?.category || '',
        percentage: alloc.percentage,
        note: alloc.note || '',
        status: alloc.status,
        createdAt: alloc.createdAt,
        revokedAt: alloc.revokedAt,
      }
      if (alloc.status === 'Active') entry.activeAllocations.push(detail)
      else entry.revokedAllocations.push(detail)
    }

    const beneficiaries = Array.from(grouped.values()).map((b) => ({
      ...b,
      status: b.activeAllocations.length > 0 ? 'Active' : 'Revoked',
      activeCount: b.activeAllocations.length,
    }))

    const revokedHistory = vaultAllocs
      .filter((a) => a.status === 'Revoked')
      .map((a) => {
        const u = usersById.get(a.beneficiaryId)
        const asset = assetsById.get(a.assetId)
        return {
          allocationId: a.allocationId,
          beneficiaryName: u?.fullName || 'Người thụ hưởng',
          beneficiaryEmail: u?.email || '',
          assetName: asset?.name || 'Tài sản',
          percentage: a.percentage,
          revokedAt: a.revokedAt || a.createdAt,
        }
      })
      .sort((a, b) => new Date(b.revokedAt).getTime() - new Date(a.revokedAt).getTime())

    return HttpResponse.json({ items: beneficiaries, revokedHistory })
  }),

  http.post(`${API}/:vaultId/assets/:assetId/allocations`, async ({ request, params }) => {
    const { user, vault, err } = authorizeOwnerVault(request, params.vaultId)
    if (err) return err

    const asset = db().assets.find(
      (a) => a.assetId === params.assetId && a.vaultId === vault.vaultId && a.status === 'Active',
    )
    if (!asset) return jsonError(404, 'Không tìm thấy tài sản trong kho.')

    const body = await request.json().catch(() => ({}))
    const { target, err: targetErr } = resolveTargetBeneficiary(user, body?.email)
    if (targetErr) return targetErr

    const percentage = Number(body?.percentage)
    if (!Number.isFinite(percentage) || percentage <= 0 || percentage > 100) {
      return jsonError(400, 'Tỷ lệ phân bổ phải lớn hơn 0% và tối đa 100%.')
    }

    const activeForAsset = activeAllocationsForAsset(asset.assetId)
    if (activeForAsset.some((a) => a.beneficiaryId === target.id)) {
      return codeError(409, 'DUPLICATE_BENEFICIARY', 'Người thụ hưởng này đã được phân bổ cho tài sản này rồi.')
    }

    const currentSum = activeForAsset.reduce((s, a) => s + a.percentage, 0)
    if (currentSum + percentage > 100) {
      return codeError(409, 'ALLOCATION_EXCEEDS_100', 'Tổng tỷ lệ phân bổ cho tài sản này không được vượt quá 100%.')
    }

    const now = new Date().toISOString()
    ensureBeneficiaryRole(target)

    const allocation = {
      allocationId: `alloc-${randomId(8)}`,
      vaultId: vault.vaultId,
      assetId: asset.assetId,
      beneficiaryId: target.id,
      percentage,
      note: String(body?.note || '').trim(),
      status: 'Active',
      createdAt: now,
      revokedAt: null,
    }
    db().allocations.push(allocation)
    asset.updatedAt = now
    persist()

    return HttpResponse.json({ allocation, asset: buildAssetDto(asset) }, { status: 201 })
  }),

  http.post(`${API}/:vaultId/beneficiary-allocations`, async ({ request, params }) => {
    const { user, vault, err } = authorizeOwnerVault(request, params.vaultId)
    if (err) return err

    const body = await request.json().catch(() => ({}))
    const { target, err: targetErr } = resolveTargetBeneficiary(user, body?.email)
    if (targetErr) return targetErr

    const percentage = Number(body?.percentage)
    if (!Number.isFinite(percentage) || percentage <= 0 || percentage > 100) {
      return jsonError(400, 'Tỷ lệ phân bổ phải lớn hơn 0% và tối đa 100%.')
    }

    const vaultAssets = db().assets.filter((a) => a.vaultId === vault.vaultId && a.status === 'Active')
    if (vaultAssets.length === 0) {
      return jsonError(422, 'Kho lưu trữ hiện chưa có tài sản hoạt động nào để phân bổ.')
    }

    const assetsWithRoom = vaultAssets.filter((asset) => {
      const used = activeAllocationsForAsset(asset.assetId).reduce((s, a) => s + a.percentage, 0)
      return used + percentage <= 100
    })

    if (assetsWithRoom.length === 0) {
      return codeError(
        409,
        'ALLOCATION_EXCEEDS_100',
        'Không có tài sản nào trong kho còn đủ phần trăm trống cho tỷ lệ đã nhập.',
      )
    }

    const eligibleAssets = assetsWithRoom.filter(
      (asset) => !activeAllocationsForAsset(asset.assetId).some((a) => a.beneficiaryId === target.id),
    )

    if (eligibleAssets.length === 0) {
      return codeError(409, 'DUPLICATE_BENEFICIARY', 'Người thụ hưởng này đã được phân bổ cho các tài sản khả dụng.')
    }

    const now = new Date().toISOString()
    ensureBeneficiaryRole(target)

    for (const asset of eligibleAssets) {
      db().allocations.push({
        allocationId: `alloc-${randomId(8)}`,
        vaultId: vault.vaultId,
        assetId: asset.assetId,
        beneficiaryId: target.id,
        percentage,
        note: String(body?.note || '').trim(),
        status: 'Active',
        createdAt: now,
        revokedAt: null,
      })
      asset.updatedAt = now
    }
    persist()

    return HttpResponse.json(
      {
        appliedCount: eligibleAssets.length,
        skippedCount: vaultAssets.length - eligibleAssets.length,
      },
      { status: 201 },
    )
  }),

  http.delete(`${API}/:vaultId/assets/:assetId/allocations/:allocationId`, ({ request, params }) => {
    const { vault, err } = authorizeOwnerVault(request, params.vaultId)
    if (err) return err

    const alloc = db().allocations.find(
      (a) =>
        a.allocationId === params.allocationId &&
        a.assetId === params.assetId &&
        a.vaultId === vault.vaultId,
    )
    if (!alloc) return jsonError(404, 'Không tìm thấy lượt phân bổ cần thu hồi.')

    if (alloc.status === 'Active') {
      alloc.status = 'Revoked'
      alloc.revokedAt = new Date().toISOString()
      persist()
    }
    return HttpResponse.json(alloc)
  }),

  http.delete(`${API}/:vaultId/beneficiaries/:beneficiaryId`, ({ request, params }) => {
    const { vault, err } = authorizeOwnerVault(request, params.vaultId)
    if (err) return err

    const beneficiaryId = Number(params.beneficiaryId)
    const matching = db().allocations.filter(
      (a) => a.vaultId === vault.vaultId && a.beneficiaryId === beneficiaryId && a.status === 'Active',
    )
    if (matching.length === 0) {
      return jsonError(404, 'Không tìm thấy người thụ hưởng hiệu lực trong kho này.')
    }

    const now = new Date().toISOString()
    for (const alloc of matching) {
      alloc.status = 'Revoked'
      alloc.revokedAt = now
    }
    persist()

    return HttpResponse.json({ revokedCount: matching.length })
  }),
]
