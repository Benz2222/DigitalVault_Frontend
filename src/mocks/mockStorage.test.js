import { describe, expect, it, vi } from 'vitest'
import { register, verifyEmail, login, resetPassword } from '../callapi/authApi'
import { DEMO_OTP } from './db'

describe('Mock persistence boundaries', () => {
  it('keeps entered passwords out of persisted registration, login and password-reset data', async () => {
    const email = 'security-fixture@example.com', original = 'Fixture-password-123', replacement = 'Replacement-password-456'
    await register({ fullName: 'Test Fixture', email, password: original })
    await verifyEmail(email, DEMO_OTP)
    await login(email, original)
    await resetPassword({ email, code: DEMO_OTP, newPassword: replacement })
    const raw = window.localStorage.getItem('aeterna.mock.db'), saved = JSON.parse(raw)
    const user = saved.users.find(item => item.email === email)
    expect(user.password).toBeUndefined()
    expect(user.mockPasswordHash).toBeTruthy()
    expect(raw).not.toContain(original)
    expect(raw).not.toContain(replacement)
    expect(Object.keys(saved.accessTokens).length).toBeGreaterThan(0)
    expect(Object.keys(saved.refreshTokens).length).toBeGreaterThan(0)
    expect(saved.resetTokens).toBeUndefined()
    expect(user.identityNumber).toBeUndefined()
  })

  it('requires deployment to explicitly choose Real Mode rather than treating a build as security approval', async () => {
    vi.stubEnv('PROD', true)
    vi.stubEnv('DEV', false)
    vi.stubEnv('VITE_USE_MOCK', 'true')
    vi.resetModules()
    try {
      expect((await import('../utils/env')).USE_MOCK).toBe(true)
    } finally { vi.unstubAllEnvs(); vi.resetModules() }
  })
})
