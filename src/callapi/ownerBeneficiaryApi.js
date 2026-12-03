import axiosClient from './axiosClient'

/** GET /vaults → VaultDtoPagedResult { items, page, pageSize, totalCount } */
export async function getOwnerVaults(params = { page: 1, pageSize: 50 }) {
  const res = await axiosClient.get('/vaults', { params })
  return res.data
}

/** GET /vaults/{vaultId}/allocations → VaultAllocationsDto { vaultId, assets } */
export async function getVaultAllocations(vaultId) {
  const res = await axiosClient.get(`/vaults/${vaultId}/allocations`)
  return res.data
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
