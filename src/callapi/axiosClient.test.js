import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { server } from '../mocks/server'
import { clearSession, getSession, saveTokens } from '../utils/tokenStorage'
import axiosClient, { ApiError, SESSION_EXPIRED_EVENT, extractErrorMessage, refreshAccessToken } from './axiosClient'

it.each(['logout', 'switch'])('discards a delayed refresh after %s without restoring the old account', async mode => {
  saveTokens({ userId: 1, accessToken: 'account-a', refreshToken: 'refresh-a' })
  let release, started
  const ready = new Promise(resolve => { started = resolve })
  server.use(http.post('*/api/v1/auth/refresh', async () => {
    started()
    await new Promise(resolve => { release = resolve })
    return HttpResponse.json({ userId: 1, accessToken: 'stale-a', refreshToken: 'stale-refresh-a' })
  }))
  const pending = refreshAccessToken()
  const outcome = pending.catch(error => error)
  await ready
  if (mode === 'logout') clearSession()
  else saveTokens({ userId: 6, accessToken: 'account-b', refreshToken: 'refresh-b' })
  release()
  await outcome
  expect(getSession()?.accessToken ?? null).toBe(mode === 'logout' ? null : 'account-b')
})

it('retries a staggered old-token 401 using the already-refreshed token', async () => {
  saveTokens({ userId: 1, accessToken: 'old', refreshToken: 'r1' })
  let refreshCalls = 0, release, started
  const ready = new Promise(resolve => { started = resolve })
  server.use(
    http.get('*/api/v1/staggered', async ({ request }) => {
      if (request.headers.get('Authorization') === 'Bearer new') return HttpResponse.json({ ok: true })
      started(); await new Promise(resolve => { release = resolve })
      return new HttpResponse(null, { status: 401 })
    }),
    http.post('*/api/v1/auth/refresh', () => { refreshCalls++; return HttpResponse.json({ userId: 1, accessToken: 'new', refreshToken: 'r2' }) }),
  )
  const pending = axiosClient.get('/staggered')
  await ready; await refreshAccessToken(); release()
  expect((await pending).data.ok).toBe(true)
  expect(refreshCalls).toBe(1)
})

describe('axiosClient', () => {
  it('request_Mutating_SendsBearerButNoCustomHeader', async () => {
    saveTokens({ userId: 1, roles: [], accessToken: 'tok', refreshToken: 'r' })
    let headers
    server.use(http.post('*/api/v1/echo', ({ request }) => {
      headers = request.headers
      return HttpResponse.json({})
    }))
    await axiosClient.post('/echo', {})
    // CORS của BE chỉ cho Authorization, Content-Type → không được gửi header tự đặt.
    expect(headers.get('X-Vault-Request')).toBeNull()
    expect(headers.get('Authorization')).toBe('Bearer tok')
  })

  it('response_ManyParallel401_RefreshesOnceAndRetries', async () => {
    saveTokens({ userId: 1, roles: [], accessToken: 'old', refreshToken: 'r1' })
    let refreshCalls = 0
    server.use(
      http.get('*/api/v1/data', ({ request }) =>
        request.headers.get('Authorization') === 'Bearer new'
          ? HttpResponse.json({ ok: true })
          : new HttpResponse(null, { status: 401 })),
      http.post('*/api/v1/auth/refresh', async () => {
        refreshCalls += 1
        return HttpResponse.json({ userId: 1, roles: [], accessToken: 'new', refreshToken: 'r2' })
      }),
    )
    const results = await Promise.all([axiosClient.get('/data'), axiosClient.get('/data'), axiosClient.get('/data')])
    expect(results.every((r) => r.data.ok)).toBe(true)
    expect(refreshCalls).toBe(1)
    expect(getSession().refreshToken).toBe('r2')
  })

  it('response_RefreshFails_ClearsSessionAndDispatchesEvent', async () => {
    saveTokens({ userId: 1, roles: [], accessToken: 'old', refreshToken: 'bad' })
    server.use(
      http.get('*/api/v1/data', () => new HttpResponse(null, { status: 401 })),
      http.post('*/api/v1/auth/refresh', () => new HttpResponse(null, { status: 401 })),
    )
    const listener = vi.fn()
    window.addEventListener(SESSION_EXPIRED_EVENT, listener)
    await expect(axiosClient.get('/data')).rejects.toMatchObject({ status: 401 })
    window.removeEventListener(SESSION_EXPIRED_EVENT, listener)
    expect(listener).toHaveBeenCalledTimes(1)
    expect(getSession()).toBeNull()
  })

  it('response_LoginReturns401_NoRefreshAttempt', async () => {
    let refreshCalls = 0
    server.use(http.post('*/api/v1/auth/refresh', () => {
      refreshCalls += 1
      return HttpResponse.json({})
    }))
    await expect(axiosClient.post('/auth/login', { email: 'x@y.z', password: 'bad' })).rejects.toBeInstanceOf(ApiError)
    expect(refreshCalls).toBe(0)
  })

  it('response_NetworkError_StatusZero', async () => {
    server.use(http.get('*/api/v1/down', () => HttpResponse.error()))
    await expect(axiosClient.get('/down')).rejects.toMatchObject({ status: 0 })
  })
})

describe('ApiError', () => {
  it('apiError_ProblemDetails_KeepsCodeAndFieldErrors', async () => {
    server.use(http.post('*/api/v1/auth/login', () => HttpResponse.json(
      { status: 401, detail: 'Invalid credentials.', code: 'INVALID_CREDENTIALS' }, { status: 401 },
    )))
    await expect(axiosClient.post('/auth/login', {})).rejects.toMatchObject({
      status: 401, code: 'INVALID_CREDENTIALS', message: 'Invalid credentials.',
    })
  })
})

describe('extractErrorMessage', () => {
  it('extractErrorMessage_ProblemDetailsWithErrors_FirstFieldError', () => {
    expect(extractErrorMessage({ title: 'One or more errors', errors: { Email: ['Email bị trùng'] } })).toBe('Email bị trùng')
  })
  it('extractErrorMessage_Detail_Used', () => {
    expect(extractErrorMessage({ title: 't', detail: 'chi tiết' })).toBe('chi tiết')
  })
  it('extractErrorMessage_Empty_ReturnsEmpty', () => {
    expect(extractErrorMessage(null)).toBe('')
  })
})
