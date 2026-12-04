import { expect, it } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from '../mocks/server'
import { saveTokens } from '../utils/tokenStorage'
import { ownerAccountApi } from './ownerAccountApi'
import * as auth from './authApi'
import { db, DEMO_PASSWORD } from '../mocks/db'

it('whitelists editable profile fields and sends password/2FA/session requests to /me', async () => {
  saveTokens({ userId: 6, accessToken: 'fixture', refreshToken: 'fixture-refresh' })
  let body
  server.use(http.put('*/api/v1/me', async ({ request }) => { body = await request.json(); return HttpResponse.json({ id: 6, ...body }) }))
  expect(await ownerAccountApi.updateProfile({ fullName: ' Test ', phone: null, roles: ['Admin'], email: 'ignored' })).toMatchObject({ fullName: 'Test' })
  expect(body).toEqual({ fullName: 'Test', phone: null })
})

it('does not return a security mutation result to a replacement session', async () => {
  saveTokens({ userId: 6, accessToken: 'a', refreshToken: 'a' })
  let release, started
  const ready = new Promise(resolve => { started = resolve })
  server.use(http.put('*/api/v1/me/password', async () => { started(); await new Promise(resolve => { release = resolve }); return HttpResponse.json({ accessToken: 'stale' }) }))
  const outcome = ownerAccountApi.changePassword({ currentPassword: 'old', newPassword: 'Valid-password-123' }).catch(error => error)
  await ready
  saveTokens({ userId: 1, accessToken: 'b', refreshToken: 'b' }); release()
  expect(await outcome).toMatchObject({ code: 'SESSION_CHANGED' })
})

it('returns token rotation and recovery data when the same session refreshes before a security write', async () => {
  saveTokens({ userId: 6, accessToken: 'old', refreshToken: 'refresh' })
  server.use(
    http.post('*/api/v1/auth/refresh', () => HttpResponse.json({ userId: 6, accessToken: 'renewed', refreshToken: 'renewed-refresh' })),
    http.post('*/api/v1/me/2fa/email/enable', ({ request }) => request.headers.get('Authorization') === 'Bearer renewed'
      ? HttpResponse.json({ recoveryCodes: ['SYNTH-23456'], tokens: { accessToken: 'replacement' } })
      : new HttpResponse(null, { status: 401 })),
  )
  expect(await ownerAccountApi.enableEmail('123456')).toMatchObject({ recoveryCodes: ['SYNTH-23456'], tokens: { accessToken: 'replacement' } })
})

it('revokes only the selected synthetic session and preserves another device session', async () => {
  const first = (await auth.login('multi@example.com', DEMO_PASSWORD)).tokens
  expect(Date.parse(first.accessTokenExpiresAt)).toBeGreaterThan(Date.now())
  expect(Date.parse(first.refreshTokenExpiresAt)).toBeGreaterThan(Date.parse(first.accessTokenExpiresAt))
  const second = (await auth.login('multi@example.com', DEMO_PASSWORD)).tokens
  saveTokens(second)
  const sessions = await ownerAccountApi.sessions()
  expect(sessions).toHaveLength(2)
  await ownerAccountApi.revokeSession(sessions.find(s => !s.isCurrent).id)
  expect(await auth.getMe()).toMatchObject({ id: 6 })
  saveTokens(first)
  await expect(auth.getMe()).rejects.toMatchObject({ status: 401 })
})

it('exercises password setup, TOTP enable, disable and one-time recovery with synthetic contracts', async () => {
  saveTokens((await auth.login('multi@example.com', DEMO_PASSWORD)).tokens)
  delete db().users.find(u => u.id === 6).password
  await ownerAccountApi.requestPasswordCode()
  saveTokens(await ownerAccountApi.setPassword({ code: '123456', newPassword: 'Synthetic-password-123' }))
  expect(await auth.getMe()).toMatchObject({ hasPassword: true })
  expect(await ownerAccountApi.setupTotp('Synthetic-password-123')).toHaveProperty('manualKey')
  const enabled = await ownerAccountApi.enableTotp('123456'); saveTokens(enabled.tokens)
  expect(await ownerAccountApi.twoFactor()).toMatchObject({ enabled: true, method: 'Totp' })
  await ownerAccountApi.requestDisableCode()
  saveTokens(await ownerAccountApi.disableTwoFactor('Synthetic-password-123', enabled.recoveryCodes[0]))
  expect(await auth.getMe()).toMatchObject({ twoFactorEnabled: false, twoFactorMethod: null })
  const login = await auth.login('multi@example.com', 'Synthetic-password-123')
  expect(login.tokens).toHaveProperty('accessToken')
})
