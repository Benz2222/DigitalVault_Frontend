import axiosClient from './axiosClient'

// Mỗi hàm = một endpoint tag Auth / Me trong swagger BE (/api/v1), trả về `data` thuần.

/**
 * POST /auth/login → 200 TokenResponse | 202 TwoFactorChallengeResponse { challengeId, method }.
 * Trả về { tokens } hoặc { challenge }.
 */
export async function login(email, password) {
  const res = await axiosClient.post('/auth/login', { email, password })
  if (res.status === 202) return { challenge: res.data }
  return { tokens: res.data }
}

/**
 * POST /auth/google { idToken } → 200 TokenResponse | 202 TwoFactorChallengeResponse.
 * idToken lấy từ nút Google Identity Services. Trả về { tokens } hoặc { challenge }.
 */
export async function googleLogin(idToken) {
  const res = await axiosClient.post('/auth/google', { idToken })
  if (res.status === 202) return { challenge: res.data }
  return { tokens: res.data }
}

/** POST /auth/2fa/verify { challengeId, code } → TokenResponse */
export async function verifyTwoFactor(challengeId, code) {
  const res = await axiosClient.post('/auth/2fa/verify', { challengeId, code })
  return res.data
}

/** POST /auth/2fa/resend { challengeId } → 204 (giữ nguyên challengeId) */
export async function resendTwoFactor(challengeId) {
  await axiosClient.post('/auth/2fa/resend', { challengeId })
}

/** POST /auth/register { fullName, email, password } → RegisterResponse { userId, status }; BE gửi mã về email. */
export async function register({ fullName, email, password }) {
  const res = await axiosClient.post('/auth/register', { fullName, email, password })
  return res.data
}

/** POST /auth/verify-email { email, code } */
export async function verifyEmail(email, code) {
  await axiosClient.post('/auth/verify-email', { email, code })
}

/** POST /auth/resend-verification { email } */
export async function resendVerification(email) {
  await axiosClient.post('/auth/resend-verification', { email })
}

/** POST /auth/password/forgot { email } → BE gửi mã đặt lại mật khẩu (không báo email có tồn tại hay không). */
export async function forgotPassword(email) {
  await axiosClient.post('/auth/password/forgot', { email })
}

/** POST /auth/password/reset { email, code, newPassword } */
export async function resetPassword({ email, code, newPassword }) {
  await axiosClient.post('/auth/password/reset', { email, code, newPassword })
}

/** GET /me → ProfileDto { id, fullName, email, phone, roles, hasPassword, twoFactorEnabled, ... } */
export async function getMe() {
  const res = await axiosClient.get('/me')
  return res.data
}

/**
 * POST /auth/logout { refreshToken }. Truyền accessToken tường minh vì phiên phía FE đã bị xóa trước khi gọi.
 */
export async function logout(refreshToken, accessToken) {
  const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined
  await axiosClient.post('/auth/logout', { refreshToken }, { headers })
}
