/** BE trả `method` của 2FA; mã từ ứng dụng xác thực (TOTP) thì không có "gửi lại mã". */
export function isAppMethod(method) {
  return /totp|authenticator|app/i.test(method ?? '')
}
