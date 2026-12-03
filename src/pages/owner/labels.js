// Presentation only: keep the API's enum values unchanged.
const STATUS_LABELS = {
  Pending_Executor: 'Chờ người thi hành', Additional_Info: 'Cần bổ sung thông tin', In_Progress: 'Đang bàn giao', Paused: 'Tạm dừng', Failure: 'Không thành công', Draft: 'Bản nháp', Active: 'Đang hoạt động', Removed: 'Đã gỡ',
  Pending: 'Chờ xác nhận', Revoked: 'Đã thu hồi', Accepted: 'Đã nhận việc',
  Pending_Legal: 'Chờ xác minh pháp lý', Approved: 'Đã phê duyệt',
  Rejected: 'Đã từ chối', Halted: 'Đã dừng', Completed: 'Đã hoàn tất',
  InProgress: 'Đang xử lý', Locked: 'Đã khóa', Suspended: 'Tạm ngưng',
  Success: 'Thành công', Failed: 'Không thành công',
  UnderHandover: 'Đang bàn giao', Released: 'Đã bàn giao', Closed: 'Đã đóng',
  Cancelled: 'Đã hủy', Declined: 'Đã từ chối', Replaced: 'Đã thay thế',
}

export const ownerStatusLabel = status => STATUS_LABELS[status] || 'Chưa xác định'
export const ownerTimelineLabel = label => STATUS_LABELS[label] || label
