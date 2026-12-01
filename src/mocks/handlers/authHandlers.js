import { http, HttpResponse } from 'msw'
import { DEMO_OTP, db, persist, randomId } from '../db'

// Mô phỏng các endpoint tag Auth theo đúng hình dạng DTO trong swagger.
const API = '*/api/auth'
const CHALLENGE_TTL_MS = 5 * 60 * 1000

const error = (status, message) => HttpResponse.json({ message }, { status })

function issueTokens(user) {
  const d = db()
  const accessToken = `mock-access-${user.userId}-${randomId(12)}`
  const refreshToken = `mock-refresh-${user.userId}-${randomId(12)}`
  d.accessTokens[accessToken] = user.userId
  d.refreshTokens[refreshToken] = user.userId
  persist()
  return {
    userId: user.userId,
    roles: user.roles,
    accessToken,
    tokenType: 'Bearer',
    expiresIn: 900,
    refreshToken,
    refreshTokenExpiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
  }
}

function newChallenge(payload) {
  const d = db()
  const challengeId = randomId(32)
  const expiresAt = Date.now() + CHALLENGE_TTL_MS
  d.challenges[challengeId] = { ...payload, expiresAt }
  persist()
  return { challengeId, expiresAt }
}

function takeChallenge(challengeId, type) {
  const c = db().challenges[challengeId]
  if (!c || c.type !== type) return { err: error(400, 'Invalid challenge.') }
  if (c.expiresAt < Date.now()) return { err: error(400, 'Challenge expired.') }
  return { challenge: c }
}

function userFromRequest(request) {
  const auth = request.headers.get('Authorization') || ''
  const token = auth.replace(/^Bearer\s+/i, '')
  const userId = db().accessTokens[token]
  return db().users.find((u) => u.userId === userId) || null
}

const toMe = (u) => ({ userId: u.userId, fullName: u.fullName, email: u.email, roles: u.roles, status: u.status })

export const authHandlers = [
  http.post(`${API}/login`, async ({ request }) => {
    const { email, password } = await request.json()
    const user = db().users.find((u) => u.email.toLowerCase() === String(email || '').toLowerCase())
    if (!user || user.password !== password) return error(401, 'Invalid email or password.')
    if (user.status === 'Locked') return error(403, 'Account is locked.')
    if (user.status === 'Disabled') return error(403, 'Account is disabled.')
    if (user.twoFactorEnabled) {
      const { challengeId, expiresAt } = newChallenge({ type: '2fa', userId: user.userId })
      return HttpResponse.json(
        { challengeId, method: 'Email', expiresAt: new Date(expiresAt).toISOString(), requiresTwoFactor: true },
        { status: 202 },
      )
    }
    return HttpResponse.json(issueTokens(user))
  }),

  http.post(`${API}/2fa/verify`, async ({ request }) => {
    const { challengeId, code } = await request.json()
    const { challenge, err } = takeChallenge(challengeId, '2fa')
    if (err) return err
    if (code !== DEMO_OTP) return error(400, 'Invalid code.')
    delete db().challenges[challengeId]
    const user = db().users.find((u) => u.userId === challenge.userId)
    return HttpResponse.json(issueTokens(user))
  }),

  http.post(`${API}/2fa/resend`, async ({ request }) => {
    const { challengeId } = await request.json()
    const { challenge, err } = takeChallenge(challengeId, '2fa')
    if (err) return err
    challenge.expiresAt = Date.now() + CHALLENGE_TTL_MS
    persist()
    return HttpResponse.json({
      challengeId, method: 'Email', expiresAt: new Date(challenge.expiresAt).toISOString(), requiresTwoFactor: true,
    })
  }),

  http.post(`${API}/register/request`, async ({ request }) => {
    const input = await request.json()
    if (!input.fullName || !input.email || !input.password) return error(400, 'Thiếu thông tin bắt buộc.')
    if (input.password !== input.confirmPassword) return error(400, 'Mật khẩu xác nhận không khớp.')
    const exists = db().users.some((u) => u.email.toLowerCase() === input.email.toLowerCase())
    if (exists) return error(409, 'Email already exists.')
    const { challengeId } = newChallenge({ type: 'register', input })
    return HttpResponse.json({
      challengeId, expiresInSeconds: CHALLENGE_TTL_MS / 1000, message: 'Mã OTP đã được gửi tới email của bạn.',
    })
  }),

  http.post(`${API}/register/confirm`, async ({ request }) => {
    const { challengeId, code } = await request.json()
    const { challenge, err } = takeChallenge(challengeId, 'register')
    if (err) return err
    if (code !== DEMO_OTP) return error(400, 'Invalid code.')
    const d = db()
    const { input } = challenge
    if (d.users.some((u) => u.email.toLowerCase() === input.email.toLowerCase())) return error(409, 'Email already exists.')
    const user = {
      userId: d.nextUserId++,
      fullName: input.fullName,
      email: input.email,
      phone: input.phone || null,
      identityNumber: input.identityNumber || null,
      password: input.password,
      roles: ['Owner'],
      status: 'Active',
      twoFactorEnabled: false,
    }
    d.users.push(user)
    delete d.challenges[challengeId]
    persist()
    const { password: _p, twoFactorEnabled: _t, status: _s, ...dto } = user
    return HttpResponse.json(dto, { status: 201 })
  }),

  http.post(`${API}/forgot-password`, async () =>
    // Không tiết lộ email có tồn tại hay không.
    HttpResponse.json({ expiresInSeconds: 300, message: 'Nếu email tồn tại, mã OTP đã được gửi.' }),
  ),

  http.post(`${API}/forgot-password/verify-otp`, async ({ request }) => {
    const { email, code } = await request.json()
    const user = db().users.find((u) => u.email.toLowerCase() === String(email || '').toLowerCase())
    if (!user || code !== DEMO_OTP) return error(400, 'Invalid code.')
    const resetToken = randomId(32)
    db().resetTokens[user.email.toLowerCase()] = resetToken
    persist()
    return HttpResponse.json({ resetToken, expiresInSeconds: 600, message: 'Xác thực thành công.' })
  }),

  http.post(`${API}/reset-password`, async ({ request }) => {
    const { email, resetToken, newPassword, confirmPassword } = await request.json()
    const key = String(email || '').toLowerCase()
    if (!resetToken || db().resetTokens[key] !== resetToken) return error(400, 'Reset token is invalid or expired.')
    if (newPassword !== confirmPassword) return error(400, 'Mật khẩu xác nhận không khớp.')
    const user = db().users.find((u) => u.email.toLowerCase() === key)
    user.password = newPassword
    delete db().resetTokens[key]
    persist()
    return new HttpResponse(null, { status: 200 })
  }),

  http.post(`${API}/refresh-token`, async ({ request }) => {
    const { refreshToken } = await request.json()
    const d = db()
    const userId = d.refreshTokens[refreshToken]
    if (!userId) return error(401, 'Invalid refresh token.')
    delete d.refreshTokens[refreshToken]
    const user = d.users.find((u) => u.userId === userId)
    return HttpResponse.json(issueTokens(user))
  }),

  http.get(`${API}/me`, ({ request }) => {
    const user = userFromRequest(request)
    if (!user) return new HttpResponse(null, { status: 401 })
    return HttpResponse.json(toMe(user))
  }),

  http.post(`${API}/logout`, async ({ request }) => {
    const { refreshToken } = await request.json().catch(() => ({}))
    const d = db()
    const auth = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')
    delete d.accessTokens[auth]
    if (refreshToken) delete d.refreshTokens[refreshToken]
    persist()
    return new HttpResponse(null, { status: 200 })
  }),
]
