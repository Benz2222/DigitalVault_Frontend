import axiosClient, { API_BASE_URL } from './axiosClient'
import { USE_MOCK } from '../utils/env'
import { getAccessToken } from '../utils/tokenStorage'
import { assertRemoteOwnerSession, createDeployedOwnerApi, ownerApiBase } from './ownerRemoteApi'

// Owner blueprint namespace only; never migrate the shared authentication base implicitly.
const baseURL = ownerApiBase(API_BASE_URL)
const id = encodeURIComponent
async function request(method, url, data, options = {}) {
  if (!USE_MOCK) assertRemoteOwnerSession(getAccessToken())
  const response = await axiosClient.request({ baseURL, method, url, data, ...options })
  return response.data
}
const get = (url, params, signal) => request('get', url, undefined, { params, signal })
const vaultPath = (vaultId) => `/vaults/${id(vaultId)}`
const assetPath = (vaultId, assetId) => `${vaultPath(vaultId)}/assets${assetId ? `/${id(assetId)}` : ''}`
// shortcut: metadata choices use existing pages until searchable picker/detail DTOs are confirmed.
async function collectPages(url, signal) {
  const items = []
  for (let page = 1; ; page += 1) {
    const result = await get(url, { page, pageSize: 100 }, signal)
    items.push(...result.items)
    if (items.length >= result.totalCount || result.items.length < 100) return { items, totalCount: result.totalCount }
  }
}

// DTO projections/filter fields currently MOCK_ONLY; endpoint methods follow the blueprint.
const mockOwnerApi = {
  profile: signal => get('/me', undefined, signal),
  saveVaultInstructions: (vaultId, input) => request('put', `${vaultPath(vaultId)}/handover-instructions`, { instructions: input.instructions, version: input.version }),
  saveAssetInstructions: (vaultId, assetId, input) => request('put', `${assetPath(vaultId, assetId)}/handover-instructions`, { instructions: input.instructions, version: input.version }),
  vaults: (params, signal) => get('/vaults', params, signal),
  vault: (vaultId, signal) => get(vaultPath(vaultId), undefined, signal),
  createVault: (input) => request('post', '/vaults', input),
  updateVault: (vaultId, input) => request('put', vaultPath(vaultId), input),
  removeVault: (vaultId) => request('delete', vaultPath(vaultId)),
  readiness: (vaultId, signal) => get(`${vaultPath(vaultId)}/readiness`, undefined, signal),
  activateVault: (vaultId) => request('post', `${vaultPath(vaultId)}/activate`),
  assets: (vaultId, params, signal) => get(assetPath(vaultId), params, signal),
  assetOptions: (vaultId, signal) => collectPages(assetPath(vaultId), signal),
  asset: (vaultId, assetId, signal) => get(assetPath(vaultId, assetId), undefined, signal),
  createAsset: (vaultId, input) => request('post', assetPath(vaultId), input),
  updateAsset: (vaultId, assetId, input) => request('put', assetPath(vaultId, assetId), input),
  removeAsset: (vaultId, assetId) => request('delete', assetPath(vaultId, assetId)),
  secret: (vaultId, assetId) => get(`${assetPath(vaultId, assetId)}/secret`),
  allocations: (vaultId, signal) => get(`${vaultPath(vaultId)}/allocations`, undefined, signal),
  beneficiaries: (vaultId, signal) => get(`${vaultPath(vaultId)}/beneficiaries`, undefined, signal),
  allocate: (vaultId, assetId, input) => request('post', `${assetPath(vaultId, assetId)}/allocations`, input),
  allocateVault: (vaultId, input) => request('post', `${vaultPath(vaultId)}/beneficiary-allocations`, input),
  updateAllocation: (vaultId, allocationId, input) => request('put', `${vaultPath(vaultId)}/allocations/${id(allocationId)}`, input),
  revokeAllocation: (vaultId, allocationId) => request('delete', `${vaultPath(vaultId)}/allocations/${id(allocationId)}`),
  executor: (vaultId, signal) => get(`${vaultPath(vaultId)}/executor`, undefined, signal),
  candidates: (vaultId, params = {}, signal) => get('/owner/executors/eligible', { vaultId, ...params }, signal),
  nominate: (vaultId, executorUserId) => request('put', `${vaultPath(vaultId)}/executor`, { executorUserId }),
  revokeExecutor: (vaultId) => request('delete', `${vaultPath(vaultId)}/executor`),
  life: (signal) => get('/owner/proof-of-life', undefined, signal),
  saveLife: (input) => request('put', '/owner/proof-of-life/settings', input),
  confirmLife: () => request('post', '/owner/proof-of-life/confirm'),
  documents: (vaultId, assetId, signal) => get(`${assetPath(vaultId, assetId)}/documents`, undefined, signal),
  upload: (vaultId, assetId, file, documentType, options = {}) => {
    const data = new FormData(); data.append('file', file); data.append('documentType', documentType)
    return request('post', `${assetPath(vaultId, assetId)}/documents`, data, options)
  },
  download: (vaultId, assetId, documentId, signal) => request('get', `${assetPath(vaultId, assetId)}/documents/${id(documentId)}/content`, undefined, { responseType: 'blob', signal }),
  cases: (params, signal) => get('/owner/handover-cases', params, signal),
  caseOptions: (signal) => collectPages('/owner/handover-cases', signal),
  timeline: (caseId, signal) => get(`/handover-cases/${id(caseId)}/timeline`, undefined, signal),
  requestHaltOtp: options => request('post', '/owner/step-up/request', undefined, options),
  haltCase: (caseId, input, options) => request('post', `/owner/handover-cases/${id(caseId)}/halt`, { reason: input.reason, otpCode: input.otpCode }, options),
  removeDocument: (vaultId, assetId, documentId) => request('delete', `${assetPath(vaultId, assetId)}/documents/${id(documentId)}`),
  activity: (params, signal) => get('/me/activity', params, signal),
  accessLog: (vaultId, params, signal) => get(`/owner/vaults/${id(vaultId)}/access-log`, params, signal),
}

// No hybrid fallback: real mode never routes missing endpoints into MSW or legacy simulation.
export const ownerApi = USE_MOCK ? mockOwnerApi : createDeployedOwnerApi(request)
export const ownerCapabilities = Object.freeze({ readiness: USE_MOCK, executorManagement: true, instructions: true })
