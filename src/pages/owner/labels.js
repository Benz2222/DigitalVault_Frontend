// Presentation only: keep the API's enum values unchanged.
const STATUS_LABELS = {
  Pending_Executor: 'Chờ người thi hành', Additional_Info: 'Cần bổ sung thông tin', In_Progress: 'Đang bàn giao', Paused: 'Tạm dừng', Failure: 'Không thành công', Draft: 'Bản nháp', Active: 'Đang hoạt động', Removed: 'Đã gỡ',
  PendingAcceptance: 'Chờ nhận việc', Expired: 'Hết hạn', Pending: 'Chờ xác nhận', Revoked: 'Đã thu hồi', Accepted: 'Đã nhận việc',
  Pending_Legal: 'Chờ xác minh pháp lý', Approved: 'Đã phê duyệt',
  Rejected: 'Đã từ chối', Halted: 'Đã dừng', Completed: 'Đã hoàn tất',
  InProgress: 'Đang xử lý', Locked: 'Đã khóa', Suspended: 'Tạm ngưng',
  Success: 'Thành công', Failed: 'Không thành công',
  UnderHandover: 'Đang bàn giao', Released: 'Đã bàn giao', Closed: 'Đã đóng',
  Cancelled: 'Đã hủy', Declined: 'Đã từ chối', Replaced: 'Đã thay thế',
}

export const ownerStatusLabel = status => STATUS_LABELS[status] || 'Chưa xác định'
const ACTION_LABELS = { OpenPendingExecutor: 'Mở hồ sơ chờ người thi hành', OpenCollectingEvidence: 'Khởi tạo hồ sơ', ExecutorAccept: 'Người thi hành nhận việc', ExecutorDecline: 'Người thi hành từ chối', ExecutorTimeout: 'Hết hạn nhận việc', ExecutorTimeoutReassign: 'Hệ thống phân công lại sau hết hạn', SubmitForLegalReview: 'Nộp xác minh pháp lý', VerifierApprove: 'Phê duyệt pháp lý', VerifierReject: 'Từ chối pháp lý', VerifierRequestInfo: 'Yêu cầu bổ sung', ReleaseGrants: 'Cấp quyền bàn giao', CompleteHandover: 'Hoàn tất bàn giao', OwnerHalt: 'Chủ sở hữu dừng hồ sơ', AdminCancel: 'Quản trị viên hủy hồ sơ' }
export const ownerTimelineLabel = label => ACTION_LABELS[label] || STATUS_LABELS[label] || label
