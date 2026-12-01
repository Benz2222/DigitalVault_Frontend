// Kiểm tra sớm phía FE, bám theo giới hạn DataAnnotations trong swagger. BE luôn kiểm tra lại.
export const LIMITS = Object.freeze({
  fullName: 100,
  email: 150,
  phone: 20,
  identityNumber: 20,
  passwordMin: 12,
  passwordMax: 1024,
})

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(value) {
  const v = (value ?? '').trim()
  if (!v) return 'Vui lòng nhập email.'
  if (v.length > LIMITS.email) return `Email tối đa ${LIMITS.email} ký tự.`
  if (!EMAIL_RE.test(v)) return 'Email không hợp lệ.'
  return ''
}

/** Mật khẩu khi đăng nhập: chỉ cần có. */
export function validateLoginPassword(value) {
  return value ? '' : 'Vui lòng nhập mật khẩu.'
}

/** Mật khẩu mới: ≥ 12 ký tự, có chữ số và ký tự đặc biệt. */
export function validateNewPassword(value) {
  const v = value ?? ''
  if (!v) return 'Vui lòng nhập mật khẩu.'
  if (v.length < LIMITS.passwordMin) return `Mật khẩu tối thiểu ${LIMITS.passwordMin} ký tự.`
  if (v.length > LIMITS.passwordMax) return `Mật khẩu tối đa ${LIMITS.passwordMax} ký tự.`
  if (!/\d/.test(v)) return 'Mật khẩu phải có ít nhất một chữ số.'
  if (!/[^A-Za-z0-9]/.test(v)) return 'Mật khẩu phải có ít nhất một ký tự đặc biệt.'
  return ''
}

/** Từng điều kiện mật khẩu để hiển thị dạng checklist. */
export function passwordChecks(value) {
  const v = value ?? ''
  return [
    { label: `Ít nhất ${LIMITS.passwordMin} ký tự`, ok: v.length >= LIMITS.passwordMin },
    { label: 'Có ít nhất một chữ số', ok: /\d/.test(v) },
    { label: 'Có ít nhất một ký tự đặc biệt (ví dụ @, #, !)', ok: /[^A-Za-z0-9]/.test(v) },
  ]
}

export function validateConfirmPassword(password, confirm) {
  if (!confirm) return 'Vui lòng nhập lại mật khẩu.'
  return password === confirm ? '' : 'Mật khẩu xác nhận không khớp.'
}

export function validateFullName(value) {
  const v = (value ?? '').trim()
  if (!v) return 'Vui lòng nhập họ tên.'
  if (v.length > LIMITS.fullName) return `Họ tên tối đa ${LIMITS.fullName} ký tự.`
  return ''
}

/** Số điện thoại: tuỳ chọn. */
export function validatePhone(value) {
  const v = (value ?? '').trim()
  if (!v) return ''
  if (v.length > LIMITS.phone) return `Số điện thoại tối đa ${LIMITS.phone} ký tự.`
  if (!/^\+?[0-9 .-]{8,}$/.test(v)) return 'Số điện thoại không hợp lệ.'
  return ''
}

/** Bỏ khoảng trắng trong CCCD (cho phép người dùng gõ "0790 1234 5678"). */
export function normalizeIdentityNumber(value) {
  return (value ?? '').replace(/\s+/g, '')
}

/** CCCD: tuỳ chọn; nếu nhập phải đủ 12 chữ số. */
export function validateIdentityNumber(value) {
  const v = normalizeIdentityNumber(value)
  if (!v) return ''
  if (!/^\d{12}$/.test(v)) return 'CCCD phải gồm đúng 12 chữ số.'
  return ''
}

export function validateOtp(value) {
  const v = (value ?? '').trim()
  if (!v) return 'Vui lòng nhập mã xác thực.'
  if (!/^\d{4,8}$/.test(v)) return 'Mã xác thực chỉ gồm chữ số.'
  return ''
}

/** Dữ liệu gửi BE theo RegisterInput (bỏ trường tuỳ chọn rỗng, CCCD bỏ khoảng trắng). */
export function toRegisterInput(form) {
  const input = {
    fullName: form.fullName.trim(),
    email: form.email.trim(),
    password: form.password,
    confirmPassword: form.confirmPassword,
  }
  if (form.phone.trim()) input.phone = form.phone.trim()
  const cccd = normalizeIdentityNumber(form.identityNumber)
  if (cccd) input.identityNumber = cccd
  return input
}

/** Chạy một bộ quy tắc { field: () => message } và trả về object lỗi (rỗng nếu hợp lệ). */
export function collectErrors(rules) {
  const errors = {}
  for (const [field, check] of Object.entries(rules)) {
    const msg = check()
    if (msg) errors[field] = msg
  }
  return errors
}
