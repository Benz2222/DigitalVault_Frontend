import axiosClient from './axiosClient'

/** GET /vaults → Danh sách kho của chủ sở hữu */
export async function getOwnerVaults() {
  const res = await axiosClient.get('/vaults')
  return res.data
}

/** GET /vaults/{vaultId}/assets → Danh sách tài sản & tiến độ phân bổ trong kho (không chứa bí mật) */
export async function getVaultAssets(vaultId) {
  const res = await axiosClient.get(`/vaults/${vaultId}/assets`)
  return res.data
}

/** GET /vaults/{vaultId}/beneficiaries → Danh sách người thụ hưởng & phân bổ thuộc kho */
export async function getVaultBeneficiaries(vaultId) {
  const res = await axiosClient.get(`/vaults/${vaultId}/beneficiaries`)
  return res.data
}

/** POST /vaults/{vaultId}/assets/{assetId}/allocations → Phân bổ tỷ lệ % cho một tài sản */
export async function allocateAsset(vaultId, assetId, payload) {
  const res = await axiosClient.post(`/vaults/${vaultId}/assets/${assetId}/allocations`, payload)
  return res.data
}

/** POST /vaults/{vaultId}/beneficiary-allocations → Phân bổ tỷ lệ % cho các tài sản khả dụng trong cả kho */
export async function allocateVault(vaultId, payload) {
  const res = await axiosClient.post(`/vaults/${vaultId}/beneficiary-allocations`, payload)
  return res.data
}

/** DELETE /vaults/{vaultId}/assets/{assetId}/allocations/{allocationId} → Thu hồi 1 lượt phân bổ */
export async function revokeAllocation(vaultId, assetId, allocationId) {
  const res = await axiosClient.delete(`/vaults/${vaultId}/assets/${assetId}/allocations/${allocationId}`)
  return res.data
}

/** DELETE /vaults/{vaultId}/beneficiaries/{beneficiaryId} → Gỡ người thụ hưởng khỏi kho */
export async function removeVaultBeneficiary(vaultId, beneficiaryId) {
  const res = await axiosClient.delete(`/vaults/${vaultId}/beneficiaries/${beneficiaryId}`)
  return res.data
}
