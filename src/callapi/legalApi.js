import axiosClient from './axiosClient'

// Cổng Người thẩm định pháp lý — tag Legal trong swagger BE /api/v1. Mỗi hàm trả `data` thuần.
// Danh sách có phân trang: { items, page, pageSize, totalCount }.

/** GET /legal/cases?Status&Page&PageSize → LegalCaseSummaryDtoPagedResult */
export async function listCases({ status, page, pageSize } = {}) {
  const res = await axiosClient.get('/legal/cases', {
    params: { ...(status ? { Status: status } : {}), ...(page ? { Page: page } : {}), ...(pageSize ? { PageSize: pageSize } : {}) },
  })
  return res.data
}

/**
 * Lấy hồ sơ thuộc nhiều trạng thái (gọi từng `Status` rồi gộp, mới gửi trước).
 * Một trạng thái lỗi không làm hỏng cả danh sách; chỉ ném lỗi khi mọi lần gọi đều lỗi.
 */
export async function listCasesByStatuses(statuses, pageSize = 100) {
  const settled = await Promise.allSettled(statuses.map((status) => listCases({ status, page: 1, pageSize })))
  const ok = settled.filter((r) => r.status === 'fulfilled')
  if (settled.length > 0 && ok.length === 0) throw settled[0].reason
  const seen = new Set()
  const time = (c) => new Date(c.submittedAt ?? c.initiatedAt).getTime()
  return ok
    .flatMap((r) => r.value?.items ?? [])
    .filter((c) => (seen.has(c.caseId) ? false : seen.add(c.caseId)))
    .sort((a, b) => time(b) - time(a))
}

/** GET /legal/cases/{id} → LegalCaseDetailDto (có `canDecide`, `version`) */
export async function getCase(caseId) {
  const res = await axiosClient.get(`/legal/cases/${caseId}`)
  return res.data
}

/** GET /legal/cases/{id}/documents → HandoverDocumentDto[] */
export async function listCaseDocuments(caseId) {
  const res = await axiosClient.get(`/legal/cases/${caseId}/documents`)
  return res.data
}

/** GET /legal/cases/{id}/documents/{docId}/content → Blob */
export async function downloadCaseDocument(caseId, documentId) {
  const res = await axiosClient.get(`/legal/cases/${caseId}/documents/${documentId}/content`, { responseType: 'blob' })
  return res.data
}

/** POST /legal/cases/{id}/documents/{docId}/verify-signature → VerifySignatureResultDto */
export async function verifyDocumentSignature(caseId, documentId) {
  const res = await axiosClient.post(`/legal/cases/${caseId}/documents/${documentId}/verify-signature`)
  return res.data
}

// ---------- Quyết định thẩm định (gửi kèm `version` để BE chặn ghi đè) ----------

/** POST /legal/cases/{id}/approve { comment?, version } → LegalDecisionResultDto */
export async function approveCase(caseId, { comment, version }) {
  const res = await axiosClient.post(`/legal/cases/${caseId}/approve`, { comment: comment || null, version })
  return res.data
}

/** POST /legal/cases/{id}/reject { comment, version } → LegalDecisionResultDto */
export async function rejectCase(caseId, { comment, version }) {
  const res = await axiosClient.post(`/legal/cases/${caseId}/reject`, { comment, version })
  return res.data
}

/** POST /legal/cases/{id}/request-info { comment, version } → LegalDecisionResultDto */
export async function requestAdditionalInfo(caseId, { comment, version }) {
  const res = await axiosClient.post(`/legal/cases/${caseId}/request-info`, { comment, version })
  return res.data
}

/** GET /legal/history?Decision&Page&PageSize → LegalHistoryItemDtoPagedResult */
export async function listHistory({ decision, page, pageSize } = {}) {
  const res = await axiosClient.get('/legal/history', {
    params: { ...(decision ? { Decision: decision } : {}), ...(page ? { Page: page } : {}), ...(pageSize ? { PageSize: pageSize } : {}) },
  })
  return res.data
}
