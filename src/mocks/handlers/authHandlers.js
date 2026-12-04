import { issueMockTokens, revokeMockSession } from '../sessions'
import { http, HttpResponse } from 'msw'
import { DEMO_OTP, DEMO_RECOVERY_CODE, db, persist, randomId } from '../db'
import { userFromRequest } from '../helpers'
import { hasMockPassword, matchesMockPassword, setMockPassword } from '../passwords'

// Giả lập tag Auth + GET /me của BE /api/v1, đúng hình dạng DTO và ProblemDetails (có `code`) BE trả thật.
const API = '*/api/v1'
const CHALLENGE_TTL_MS = 5 * 60 * 1000

function problem(status, code, detail, errors) {
  return HttpResponse.json(
    { title: detail, status, detail, code, ...(errors ? { errors } : {}) },
    { status },
  )
}

const validation = (errors) => problem(400, 'VALIDATION_FAILED', 'One or more validation errors occurred.', errors)

function passwordErrors(password) {
  const out = []
  const v = password ?? ''
  if (v.length < 12 || v.length > 128) out.push('Password must be 12-128 characters long.')
  if (!/\p{L}/u.test(v) || !/\d/.test(v)) out.push('Password must contain at least one letter and one digit.')
  return out
}

const findByEmail = (email) =>
  db().users.find((u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase())

const toUserDto = (u) => ({ id: u.id, fullName: u.fullName, email: u.email, roles: u.roles })

const issueTokens = (user, previousRefreshToken) => issueMockTokens(user, { previousRefreshToken })

export const authHandlers = [
  http.post(`${API}/auth/login`, async ({ request }) => {
    const { email, password } = await request.json()
    const user = findByEmail(email)
    if (!await matchesMockPassword(user, password)) return problem(401, 'INVALID_CREDENTIALS', 'Invalid credentials.')
    // Swagger: 401 INVALID_CREDENTIALS | ACCOUNT_LOCKED_OUT | EMAIL_NOT_VERIFIED | ACCOUNT_DISABLED.
    if (user.status === 'Locked') return problem(401, 'ACCOUNT_LOCKED_OUT', 'The account is locked out.')
    if (!user.emailVerified) return problem(401, 'EMAIL_NOT_VERIFIED', 'Email is not verified.')
    if (user.twoFactorMethod) {
      const challengeId = randomId(32)
      db().challenges[challengeId] = { userId: user.id, expiresAt: Date.now() + CHALLENGE_TTL_MS }
      persist()
      return HttpResponse.json({ challengeId, method: user.twoFactorMethod }, { status: 202 })
    }
    return HttpResponse.json(issueTokens(user))
  }),

  // idToken giả: 'google-ok' → vào thẳng (executor), 'google-2fa' → cần 2FA (owner), còn lại → token sai.
  http.post(`${API}/auth/google`, async ({ request }) => {
    const { idToken } = await request.json()
    if (idToken === 'google-ok') return HttpResponse.json(issueTokens(findByEmail('executor@example.com')))
    if (idToken === 'google-2fa') {
      const user = findByEmail('owner@example.com')
      const challengeId = randomId(32)
      db().challenges[challengeId] = { userId: user.id, expiresAt: Date.now() + CHALLENGE_TTL_MS }
      persist()
      return HttpResponse.json({ challengeId, method: user.twoFactorMethod }, { status: 202 })
    }
    if (idToken === 'google-unavailable') return problem(503, 'GOOGLE_UNAVAILABLE', 'Google sign-in is temporarily unavailable.')
    return problem(401, 'INVALID_GOOGLE_TOKEN', 'The Google token is invalid.')
  }),

  http.post(`${API}/auth/2fa/verify`, async ({ request }) => {
    const { challengeId, code } = await request.json()
    const c = db().challenges[challengeId]
    const user = c && db().users.find(u => u.id === c.userId)
    if (!c || !user || c.expiresAt < Date.now() || (code !== DEMO_OTP && (code !== DEMO_RECOVERY_CODE || user.mockRecoveryAvailable === false))) {
      return problem(401, 'INVALID_TWO_FACTOR_CODE', 'The code is invalid or has expired.')
    }
    delete db().challenges[challengeId]
    if (code === DEMO_RECOVERY_CODE) user.mockRecoveryAvailable = false
    return HttpResponse.json(issueTokens(user))
  }),

  http.post(`${API}/auth/2fa/resend`, () => new HttpResponse(null, { status: 204 })),

  http.post(`${API}/auth/register`, async ({ request }) => {
    const { fullName, email, password } = await request.json()
    const errors = {}
    if (!String(fullName || '').trim()) errors.fullName = ["'Full Name' must not be empty."]
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || ''))) errors.email = ["'Email' must be a valid email address."]
    const pw = passwordErrors(password)
    if (pw.length) errors.password = pw
    if (Object.keys(errors).length) return validation(errors)
    if (findByEmail(email)) return problem(409, 'EMAIL_ALREADY_EXISTS', 'Email already exists.')
    const d = db()
    const user = {
      id: d.nextUserId++,
      fullName: fullName.trim(),
      email: email.trim(),
      roles: ['Owner'],
      status: 'PendingVerification',
      emailVerified: false,
      twoFactorMethod: null,
    }
    await setMockPassword(user, password)
    d.users.push(user)
    persist()
    return HttpResponse.json({ userId: user.id, status: user.status }, { status: 201 })
  }),

  http.post(`${API}/auth/verify-email`, async ({ request }) => {
    const { email, code } = await request.json()
    const user = findByEmail(email)
    if (!user || code !== DEMO_OTP) {
      return problem(400, 'INVALID_OTP', 'The verification code is invalid or has expired.')
    }
    user.emailVerified = true
    user.status = 'Active'
    persist()
    return new HttpResponse(null, { status: 204 })
  }),

  http.post(`${API}/auth/resend-verification`, () => new HttpResponse(null, { status: 204 })),

  // Không tiết lộ email có tồn tại hay không.
  http.post(`${API}/auth/password/forgot`, () => new HttpResponse(null, { status: 204 })),

  http.post(`${API}/auth/password/reset`, async ({ request }) => {
    const { email, code, newPassword } = await request.json()
    const pw = passwordErrors(newPassword)
    if (pw.length) return validation({ newPassword: pw })
    const user = findByEmail(email)
    if (!user || code !== DEMO_OTP) {
      return problem(400, 'INVALID_OTP', 'The verification code is invalid or has expired.')
    }
    await setMockPassword(user, newPassword)
    persist()
    return new HttpResponse(null, { status: 204 })
  }),

  http.post(`${API}/auth/refresh`, async ({ request }) => {
    const { refreshToken } = await request.json()
    const d = db()
    const userId = d.refreshTokens[refreshToken]
    if (!userId) return problem(401, 'INVALID_REFRESH_TOKEN', 'The refresh token is invalid.')
    delete d.refreshTokens[refreshToken]
    return HttpResponse.json(issueTokens(d.users.find((u) => u.id === userId), refreshToken))
  }),

  http.get(`${API}/me`, ({ request }) => {
    const user = userFromRequest(request)
    if (!user) return problem(401, 'UNAUTHENTICATED', 'Unauthorized')
    return HttpResponse.json({
      ...toUserDto(user),
      phone: user.phone || null,
      hasPassword: hasMockPassword(user),
      twoFactorEnabled: Boolean(user.twoFactorMethod),
      twoFactorMethod: user.twoFactorMethod,
      googleLinked: false,
    })
  }),

  http.post(`${API}/auth/logout`, async ({ request }) => {
    const { refreshToken } = await request.json().catch(() => ({}))
    const d = db()
    const auth = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '')
    const session = d.sessions?.find(s => s.accessToken === auth || s.refreshToken === refreshToken)
    if (session) revokeMockSession(session)
    delete d.accessTokens[auth]
    if (refreshToken) delete d.refreshTokens[refreshToken]
    persist()
    return new HttpResponse(null, { status: 204 })
  }),
]
