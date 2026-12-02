/**
 * Nhãn tiếng Việt và tông màu chuẩn hóa cho trạng thái, phân loại và mức độ ưu tiên.
 * Tách khỏi component .jsx để đảm bảo quy tắc react-refresh/only-export-components.
 */
export const STATUS_META = Object.freeze({
  // Trạng thái hồ sơ bàn giao / thẩm định
  Activated: { label: 'Mới kích hoạt', tone: 'info' },
  PendingVerification: { label: 'Chờ thẩm định', tone: 'warning' },
  AdditionalInfoRequired: { label: 'Yêu cầu bổ sung', tone: 'warning' },
  Approved: { label: 'Đã phê duyệt', tone: 'success' },
  InProgress: { label: 'Đang bàn giao', tone: 'info' },
  Completed: { label: 'Hoàn tất', tone: 'success' },
  Rejected: { label: 'Đã từ chối', tone: 'danger' },

  // Trạng thái tài khoản
  Active: { label: 'Đang hoạt động', tone: 'success' },
  Locked: { label: 'Đang khóa', tone: 'danger' },
  Disabled: { label: 'Vô hiệu hóa', tone: 'neutral' },

  // Phân loại thông báo
  Handover: { label: 'Bàn giao di sản', tone: 'dark' },
  Verification: { label: 'Thẩm định pháp lý', tone: 'info' },
  Asset: { label: 'Tài sản số', tone: 'success' },
  Security: { label: 'Bảo mật', tone: 'danger' },
  System: { label: 'Hệ thống', tone: 'neutral' },

  // Mức độ ưu tiên
  Normal: { label: 'Thông thường', tone: 'neutral' },
  High: { label: 'Ưu tiên cao', tone: 'warning' },
  Critical: { label: 'Khẩn cấp', tone: 'danger' },
})

export function getStatusMeta(status) {
  if (!status) return { label: 'Không xác định', tone: 'neutral' }
  return STATUS_META[status] ?? { label: String(status), tone: 'neutral' }
}
