import axiosClient from './axiosClient'

export const STEP_UP_UPDATED_EVENT = 'aeterna:step-up-updated'

export function emitStepUpUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(STEP_UP_UPDATED_EVENT))
  }
}

export async function getStepUpStatus() {
  return (await axiosClient.get('/beneficiary/step-up/status')).data
}

export async function requestStepUpOtp() {
  return (await axiosClient.post('/beneficiary/step-up/request')).data
}

export async function verifyStepUpOtp({ challengeId, code }) {
  const { data } = await axiosClient.post('/beneficiary/step-up/verify', { challengeId, code })
  emitStepUpUpdated()
  return data
}

export async function getBeneficiaryAssets({ status = '', search = '' } = {}) {
  const params = {}
  if (status) params.status = status
  if (search) params.search = search
  return (await axiosClient.get('/beneficiary/assets', { params })).data
}

export async function getBeneficiaryAssetDetail(grantId) {
  return (await axiosClient.get(`/beneficiary/assets/${encodeURIComponent(grantId)}`)).data
}

export async function downloadBeneficiaryDocument(grantId, docId) {
  return (
    await axiosClient.get(
      `/beneficiary/assets/${encodeURIComponent(grantId)}/documents/${encodeURIComponent(docId)}/download`,
    )
  ).data
}

export async function getBeneficiaryHandoverStatus() {
  return (await axiosClient.get('/beneficiary/handovers/status')).data
}

export async function getBeneficiaryReceipts() {
  return (await axiosClient.get('/beneficiary/receipts')).data
}

export async function confirmBeneficiaryReceipt(grantId, { note = '' } = {}) {
  return (
    await axiosClient.post(`/beneficiary/receipts/${encodeURIComponent(grantId)}/confirm`, { note })
  ).data
}
