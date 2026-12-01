import axiosClient from './axiosClient'

// Mỗi hàm = một endpoint trong swagger (tag Auth), trả về `data` thuần.

/**
 * POST /auth/login → 200 TokenDto | 202 LoginChallengeDto (cần 2FA).
 * Trả về { tokens } hoặc { challenge }.
 */
export async function login(email, password) {
  const res = await axiosClient.post('/auth/login', { email, password })
  if (res.status === 202 || res.data?.requiresTwoFactor) return { challenge: res.data }
  return { tokens: res.data }
}

/** POST /auth/2fa/verify → TokenDto */
export async function verifyTwoFactor(challengeId, code) {
  const res = await axiosClient.post('/auth/2fa/verify', { challengeId, code })
  return res.data
}

/** POST /auth/2fa/resend → LoginChallengeDto */
export async function resendTwoFactor(challengeId) {
  const res = await axiosClient.post('/auth/2fa/resend', { challengeId })
  return res.data
}

/** POST /auth/register/request → RegisterChallengeDto (gửi OTP về email) */
export async function requestRegister(input) {
  const res = await axiosClient.post('/auth/register/request', input)
  return res.data
}

/** POST /auth/register/confirm → RegistrationDto */
export async function confirmRegister(challengeId, code) {
  const res = await axiosClient.post('/auth/register/confirm', { challengeId, code })
  return res.data
}

/** POST /auth/forgot-password → ForgotPasswordResponseDto */
export async function forgotPassword(email) {
  const res = await axiosClient.post('/auth/forgot-password', { email })
  return res.data
}

/** POST /auth/forgot-password/verify-otp → VerifyForgotPasswordOtpResponseDto (có resetToken) */
export async function verifyResetOtp(email, code) {
  const res = await axiosClient.post('/auth/forgot-password/verify-otp', { email, code })
  return res.data
}

/** POST /auth/reset-password */
export async function resetPassword({ email, resetToken, newPassword, confirmPassword }) {
  const res = await axiosClient.post('/auth/reset-password', { email, resetToken, newPassword, confirmPassword })
  return res.data
}

/** GET /auth/me → MeDto */
export async function getMe() {
  const res = await axiosClient.get('/auth/me')
  return res.data
}

/**
 * POST /auth/logout. Truyền accessToken tường minh vì phiên phía FE đã bị xóa trước khi gọi.
 */
export async function logout(refreshToken, accessToken) {
  const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined
  const res = await axiosClient.post('/auth/logout', { refreshToken }, { headers })
  return res.data
}
