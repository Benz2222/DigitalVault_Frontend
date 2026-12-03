import { describe, expect, it, vi } from 'vitest'
import { requestRegister, confirmRegister, login, verifyResetOtp } from '../../../src/callapi/authApi'
import { DEMO_OTP } from '../../../src/mocks/db'

describe('Mock storage characterization (current behavior, not security approval)', () => {
  it('inspection_RegistrationAndLogin_PersistSensitiveFixtureFields', async () => {
    const challenge = await requestRegister({
      fullName: 'Test Fixture',
      email: 'security-fixture@example.com',
      password: 'Fixture@123456',
      confirmPassword: 'Fixture@123456',
      phone: '0900000000',
      identityNumber: '000000000000',
    })
    let saved = JSON.parse(window.localStorage.getItem('aeterna.mock.db'))
    const input = saved.challenges[challenge.challengeId].input
    expect(Object.keys(input).sort()).toEqual(['confirmPassword', 'email', 'fullName', 'identityNumber', 'password', 'phone'])
    await confirmRegister(challenge.challengeId, DEMO_OTP)
    await login('security-fixture@example.com', 'Fixture@123456')
    await verifyResetOtp('security-fixture@example.com', DEMO_OTP)
    saved = JSON.parse(window.localStorage.getItem('aeterna.mock.db'))
    const user = saved.users.find((item) => item.email === 'security-fixture@example.com')
    expect(Boolean(user.password && user.phone && user.identityNumber)).toBe(true)
    expect(Object.keys(saved.accessTokens).length > 0).toBe(true)
    expect(Object.keys(saved.refreshTokens).length > 0).toBe(true)
    expect(Boolean(saved.resetTokens['security-fixture@example.com'])).toBe(true)
    expect(Object.keys(saved).sort()).toEqual(['accessTokens', 'challenges', 'nextUserId', 'refreshTokens', 'resetTokens', 'users', 'version'])
  })

  it('inspection_ProductionWithMockFlagTrue_StillEnablesMock', async () => {
    vi.stubEnv('PROD', true)
    vi.stubEnv('DEV', false)
    vi.stubEnv('VITE_USE_MOCK', 'true')
    vi.resetModules()
    try {
      const { USE_MOCK } = await import('../../../src/utils/env')
      expect(USE_MOCK).toBe(true)
    } finally {
      vi.unstubAllEnvs()
      vi.resetModules()
    }
  })
})
