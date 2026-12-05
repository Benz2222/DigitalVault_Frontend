import axiosClient from './axiosClient'

/** GET /vaults → VaultDtoPagedResult { items, page, pageSize, totalCount } */
export async function getOwnerVaults(params = { page: 1, pageSize: 50 }) {
  const res = await axiosClient.get('/vaults', { params })
  return res.data
}

/** GET /vaults/{vaultId}/allocations → VaultAllocationsDto { vaultId, assets } */
export async function getVaultAllocations(vaultId) {
  const res = await axiosClient.get(`/vaults/${vaultId}/allocations`)
  if (Array.isArray(res.data?.assets)) return res.data

  const items = Array.isArray(res.data?.items) ? res.data.items : []
  const assetsRes = await axiosClient.get(`/vaults/${vaultId}/assets`, { params: { page: 1, pageSize: 100 } })
  const assetList = Array.isArray(assetsRes.data?.items) ? assetsRes.data.items : []
  const grouped = assetList.map((asset) => {
    const assetAllocs = items.filter((a) => String(a.assetId) === String(asset.id))
    const totalPct = assetAllocs.reduce((sum, a) => sum + (Number(a.percentage) || (Number(a.points) || 0) / 100), 0)
    return {
      assetId: asset.id,
      assetName: asset.name,
      category: asset.category,
      status: asset.status,
      totalPercentage: Math.round(totalPct * 100) / 100,
      allocations: assetAllocs,
    }
  })
  return { vaultId, items, assets: grouped }
}

/** POST /vaults/{vaultId}/assets/{assetId}/allocations → AllocationDto */
export async function allocateAsset(vaultId, assetId, { email, percentage }) {
  const res = await axiosClient.post(`/vaults/${vaultId}/assets/${assetId}/allocations`, {
    email,
    percentage,
  })
  return res.data
}

/** POST /vaults/{vaultId}/beneficiary-allocations → VaultAllocationCreatedDto[] */
export async function allocateVault(vaultId, { email, percentage }) {
  const res = await axiosClient.post(`/vaults/${vaultId}/beneficiary-allocations`, {
    email,
    percentage,
  })
  return res.data
}

/** PUT /vaults/{vaultId}/allocations/{allocationId} → AllocationDto */
export async function updateAllocation(vaultId, allocationId, { percentage, version }) {
  const res = await axiosClient.put(`/vaults/${vaultId}/allocations/${allocationId}`, {
    percentage,
    version,
  })
  return res.data
}

/** DELETE /vaults/{vaultId}/allocations/{allocationId} → 204 */
export async function revokeAllocation(vaultId, allocationId) {
  await axiosClient.delete(`/vaults/${vaultId}/allocations/${allocationId}`)
}

/** DELETE /vaults/{vaultId}/beneficiaries/{beneficiaryId} → 204 */
export async function removeVaultBeneficiary(vaultId, beneficiaryId) {
  await axiosClient.delete(`/vaults/${vaultId}/beneficiaries/${beneficiaryId}`)
}
