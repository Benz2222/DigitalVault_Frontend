import axiosClient from './axiosClient'

// Trao đổi trong hồ sơ bàn giao — tag HandoverCases (swagger BE /api/v1). Dùng chung cho Executor và Legal.
// Người tham gia: Người thi hành ↔ Người thẩm định. BE trả tin MỚI NHẤT trước.

/** GET /handover-cases/{id}/conversation/messages → ConversationMessageDtoPagedResult */
export async function listMessages(caseId, { page = 1, pageSize = 20 } = {}) {
  const res = await axiosClient.get(`/handover-cases/${caseId}/conversation/messages`, {
    params: { Page: page, PageSize: pageSize },
  })
  return res.data
}

/**
 * POST /handover-cases/{id}/conversation/messages → ConversationMessageDto
 * TODO(BE): swagger chưa ghi body. Tạm gửi JSON { content }; nếu BE dùng multipart (Content + File) thì chỉ sửa ở đây.
 */
export async function sendMessage(caseId, content) {
  const res = await axiosClient.post(`/handover-cases/${caseId}/conversation/messages`, { content })
  return res.data
}

/** POST /handover-cases/{id}/conversation/read → MarkConversationReadResultDto { markedCount, readAt } */
export async function markConversationRead(caseId) {
  const res = await axiosClient.post(`/handover-cases/${caseId}/conversation/read`)
  return res.data
}
