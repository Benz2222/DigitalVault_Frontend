// Dịch lỗi API sang tiếng Việt ở một chỗ.
const DEFAULT_BY_STATUS = {
  0: 'Không kết nối được máy chủ. Vui lòng kiểm tra mạng và thử lại.',
  400: 'Dữ liệu gửi lên chưa hợp lệ.',
  401: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  403: 'Bạn không có quyền thực hiện thao tác này.',
  404: 'Không tìm thấy dữ liệu yêu cầu.',
  409: 'Dữ liệu đã thay đổi hoặc bị trùng. Vui lòng tải lại và thử lại.',
  413: 'Tệp tải lên quá lớn.',
  422: 'Dữ liệu chưa đáp ứng điều kiện nghiệp vụ.',
  428: 'Cần xác thực bổ sung trước khi tiếp tục.',
  429: 'Bạn thao tác quá nhanh. Vui lòng chờ khoảng 1 phút rồi thử lại.',
  503: 'Dịch vụ tạm thời không khả dụng. Vui lòng thử lại sau.',
}

// Mã lỗi (`code`) BE trả trong ProblemDetails. Đã thấy thật khi gọi BE ngày 2026-12-03.
const BY_CODE = {
  INVALID_CREDENTIALS: 'Email hoặc mật khẩu không đúng.',
  INVALID_TWO_FACTOR_CODE: 'Mã xác thực không đúng hoặc đã hết hạn.',
  INVALID_OTP: 'Mã xác nhận không đúng hoặc đã hết hạn.',
  INVALID_REFRESH_TOKEN: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  UNAUTHENTICATED: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  INVALID_GOOGLE_TOKEN: 'Đăng nhập Google không thành công. Vui lòng thử lại.',
  CANNOT_BE_OWN_BENEFICIARY: 'Bạn không thể tự chỉ định chính mình làm người thụ hưởng.',
  ALLOCATION_EXCEEDS_LIMIT: 'Tổng tỷ lệ phân bổ cho tài sản này không được vượt quá 100%.',
  BENEFICIARY_NOT_FOUND: 'Email này chưa có tài khoản hoạt động trên hệ thống.',
  STEP_UP_REQUIRED: 'Vui lòng xác thực mã OTP để tiếp tục.',
}

// Một số câu BE trả bằng tiếng Anh → câu tiếng Việt dễ hiểu.
const KNOWN_MESSAGES = [
  [/invalid (email or password|credentials)/i, 'Email hoặc mật khẩu không đúng.'],
  [/email.*(already|exists|taken|in use|registered)/i, 'Email này đã được sử dụng.'],
  [/email.*not.*(verified|confirmed)|unverified/i, 'Email chưa được xác nhận. Vui lòng nhập mã xác nhận đã gửi tới email.'],
  [/password must be (\d+)-(\d+) characters/i, (m) => `Mật khẩu phải dài từ ${m[1]} đến ${m[2]} ký tự.`],
  [/password must contain at least one letter and one digit/i, 'Mật khẩu phải có ít nhất một chữ cái và một chữ số.'],
  [/'?full ?name'? must not be empty/i, 'Vui lòng nhập họ tên.'],
  [/must be a valid email/i, 'Email không hợp lệ.'],
  [/(invalid|incorrect|wrong).*(code|otp)|(code|otp).*(invalid|incorrect)/i, 'Mã xác thực không đúng hoặc đã hết hạn.'],
  [/(code|otp|challenge).*expired|expired.*(code|otp|challenge)/i, 'Mã xác thực đã hết hạn. Vui lòng gửi lại mã.'],
  [/locked/i, 'Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.'],
  [/disabled/i, 'Tài khoản đã bị vô hiệu hóa.'],
  [/CANNOT_BE_OWN_BENEFICIARY/i, 'Bạn không thể tự chỉ định chính mình làm người thụ hưởng.'],
  [/ALLOCATION_EXCEEDS_LIMIT/i, 'Tổng tỷ lệ phân bổ cho tài sản này không được vượt quá 100%.'],
  [/BENEFICIARY_NOT_FOUND|USER_NOT_FOUND/i, 'Email này chưa có tài khoản hoạt động trên hệ thống.'],
  [/STEP_UP_REQUIRED/i, 'Vui lòng xác thực mã OTP để tiếp tục.'],
]

function hasVietnamese(text) {
  return /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(text)
}

/** Dịch một câu lỗi đơn (vd lỗi từng trường của BE); không nhận ra thì trả ''. */
export function translateMessage(raw) {
  const text = (raw ?? '').trim()
  if (!text) return ''
  for (const [re, out] of KNOWN_MESSAGES) {
    const m = text.match(re)
    if (m) return typeof out === 'function' ? out(m) : out
  }
  return hasVietnamese(text) ? text : ''
}

/**
 * Thứ tự: thông báo riêng của màn hình (theo status) → theo `code` BE → câu đã biết → mặc định theo status.
 * @param {{status?: number, code?: string, message?: string}} error ApiError đã chuẩn hóa
 * @param {Record<number|string,string>} overrides thông báo riêng theo status hoặc theo code
 */
export function translateApiError(error, overrides = {}) {
  const status = typeof error?.status === 'number' ? error.status : 0
  const code = error?.code || ''
  if (code && overrides[code]) return overrides[code]
  if (overrides[status]) return overrides[status]
  if (code && BY_CODE[code]) return BY_CODE[code]
  const raw = (error?.message ?? '').trim()
  const known = translateMessage(raw)
  if (known) return known
  return DEFAULT_BY_STATUS[status] ?? (raw || 'Đã có lỗi xảy ra. Vui lòng thử lại.')
}

/** Lỗi theo trường của BE ({ newPassword: ['...'] }) → { newPassword: 'câu tiếng Việt' }. */
export function translateFieldErrors(error) {
  const out = {}
  for (const [field, messages] of Object.entries(error?.fieldErrors ?? {})) {
    const first = [messages].flat().find((m) => typeof m === 'string')
    const key = field.charAt(0).toLowerCase() + field.slice(1)
    if (first) out[key] = translateMessage(first) || DEFAULT_BY_STATUS[400]
  }
  return out
}
