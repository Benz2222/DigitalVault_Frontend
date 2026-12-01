// Dịch lỗi API sang tiếng Việt ở một chỗ.
const DEFAULT_BY_STATUS = {
  0: 'Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.',
  400: 'Dữ liệu gửi lên chưa hợp lệ.',
  401: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  403: 'Bạn không có quyền thực hiện thao tác này.',
  404: 'Không tìm thấy dữ liệu yêu cầu.',
  409: 'Dữ liệu đã thay đổi hoặc bị trùng. Vui lòng tải lại và thử lại.',
  413: 'Tệp tải lên quá lớn.',
  428: 'Cần xác thực bổ sung trước khi tiếp tục.',
  429: 'Bạn thao tác quá nhanh. Vui lòng chờ khoảng 1 phút rồi thử lại.',
  503: 'Dịch vụ tạm thời không khả dụng. Vui lòng thử lại sau.',
}

// Một số câu BE trả bằng tiếng Anh → câu tiếng Việt dễ hiểu.
const KNOWN_MESSAGES = [
  [/invalid (email or password|credentials)/i, 'Email hoặc mật khẩu không đúng.'],
  [/email.*(already|exists|taken|in use)/i, 'Email này đã được sử dụng.'],
  [/(invalid|incorrect|wrong).*(code|otp)|(code|otp).*(invalid|incorrect)/i, 'Mã xác thực không đúng.'],
  [/(code|otp|challenge).*expired|expired.*(code|otp|challenge)/i, 'Mã xác thực đã hết hạn. Vui lòng gửi lại mã.'],
  [/locked/i, 'Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.'],
  [/disabled/i, 'Tài khoản đã bị vô hiệu hóa.'],
]

function hasVietnamese(text) {
  return /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text)
}

/**
 * @param {{status?: number, message?: string}} error ApiError đã chuẩn hóa
 * @param {Record<number,string>} overrides thông báo riêng theo mã cho từng màn hình
 */
export function translateApiError(error, overrides = {}) {
  const status = typeof error?.status === 'number' ? error.status : 0
  if (overrides[status]) return overrides[status]
  const raw = (error?.message ?? '').trim()
  if (raw) {
    const known = KNOWN_MESSAGES.find(([re]) => re.test(raw))
    if (known) return known[1]
    if (hasVietnamese(raw)) return raw
  }
  return DEFAULT_BY_STATUS[status] ?? (raw || 'Đã có lỗi xảy ra. Vui lòng thử lại.')
}
