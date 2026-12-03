import { act, render, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '../../../src/contexts/AuthContext'
import { useAuth } from '../../../src/hooks/useAuth'
import axiosClient from '../../../src/callapi/axiosClient'
import { server } from '../../../src/mocks/server'
import { getSession } from '../../../src/utils/tokenStorage'

function deferred() {
  let resolve
  const promise = new Promise((done) => { resolve = done })
  return { promise, resolve }
}

async function setupPendingRefresh() {
  let auth
  function Probe() {
    auth = useAuth()
    return <output>{auth.status}:{auth.user?.userId ?? 'none'}</output>
  }
  render(<AuthProvider><Probe /></AuthProvider>)
  await act(async () => { await auth.login('executor@example.com', 'Owner@123456') })
  await waitFor(() => expect(auth.user?.userId).toBe(2))

  const started = deferred()
  const release = deferred()
  server.use(
    http.get('*/api/security-probe', ({ request }) => (
      request.headers.get('Authorization') === 'Bearer fixture-refreshed-A'
        ? HttpResponse.json({ ok: true })
        : new HttpResponse(null, { status: 401 })
    )),
    http.post('*/api/auth/refresh-token', async () => {
      started.resolve()
      await release.promise
      return HttpResponse.json({
        userId: 2,
        roles: ['Executor'],
        accessToken: 'fixture-refreshed-A',
        refreshToken: 'fixture-refreshed-R',
        tokenType: 'Bearer',
        expiresIn: 900,
        refreshTokenExpiresAt: '2030-01-01T00:00:00.000Z',
      })
    }),
  )
  // Attach rejection handling immediately; a future fix should reject stale retries.
  const request = axiosClient.get('/security-probe').then(() => 'resolved', () => 'rejected')
  await started.promise
  return { auth: () => auth, release: release.resolve, request }
}

describe('Shared authentication: pending refresh session ownership', () => {
  it('control_RefreshWithoutSessionChange_RetriesSuccessfully', async () => {
    const pending = await setupPendingRefresh()
    pending.release()
    expect(await pending.request).toBe('resolved')
    expect(getSession()?.userId).toBe(2)
  })

  // Break caught: an old refresh response re-populates sessionStorage after real logout.
  it('regression_RefreshFinishesAfterLogout_DoesNotRestoreSession', async () => {
    const pending = await setupPendingRefresh()
    await act(async () => { pending.auth().logout() })
    expect(getSession()).toBeNull()
    expect(pending.auth().status).toBe('anonymous')
    pending.release()
    await pending.request
    // Boolean assertion avoids dumping token DTOs in diagnostic output.
    expect(getSession() === null, 'logout must remain effective after stale refresh completes').toBe(true)
  })

  // Break caught: account A refresh overwrites account B session after actual re-login.
  it('regression_RefreshFinishesAfterNewLogin_PreservesNewAccount', async () => {
    const pending = await setupPendingRefresh()
    await act(async () => { pending.auth().logout() })
    await act(async () => { await pending.auth().login('beneficiary@example.com', 'Owner@123456') })
    expect(pending.auth().user?.userId).toBe(4)
    expect(getSession()?.userId).toBe(4)
    pending.release()
    await pending.request
    expect(getSession()?.userId, 'stale refresh must not replace the new account session').toBe(4)
  })
})
