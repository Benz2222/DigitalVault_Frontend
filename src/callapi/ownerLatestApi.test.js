import { expect, it, vi } from 'vitest'
import { createDeployedOwnerApi } from './ownerRemoteApi'

it('maps current executor fields and sends eligible paging without invented contacts', async () => {
  const request = vi.fn(async (_, path) => path.includes('eligible')
    ? { items: [{ userId: 9, fullName: 'Candidate' }], page: 2, pageSize: 20, totalCount: 21 }
    : { current: { assignmentId: 4, executorId: 9, executorName: 'Candidate', assignmentMethod: 'OwnerNominated', status: 'PendingAcceptance' }, history: [] })
  const api = createDeployedOwnerApi(request)
  expect((await api.executor('2')).current).toMatchObject({ id: '4', method: 'OwnerNominated' })
  expect((await api.candidates('2', { search: 'Can', page: 2 })).items[0]).toEqual({ userId: '9', fullName: 'Candidate' })
  expect(request.mock.calls.at(-1)[3].params).toEqual({ VaultId: '2', Search: 'Can', Page: 2, PageSize: 20 })
})

it('uses the deployed timeline instead of synthesizing timestamp history', async () => {
  const request = vi.fn(async () => [{ historyId: 7, action: 'OwnerHalt', toStatus: 'Cancelled', actorName: 'Owner', occurredAt: '2026-12-03T00:00:00Z' }])
  expect((await createDeployedOwnerApi(request).timeline('2')).events[0]).toMatchObject({ id: '7', label: 'OwnerHalt', toStatus: 'Cancelled' })
  expect(request.mock.calls[0][1]).toBe('/handover-cases/2/timeline')
})

it('uses only halt request/submit endpoints and whitelists the OTP body', async () => {
  const request = vi.fn(async () => ({ expiresAt: '2026-12-03T00:05:00Z' })), api = createDeployedOwnerApi(request)
  await api.requestHaltOtp()
  await api.haltCase('2', { reason: ' Still active ', otpCode: '123456', proofToken: 'ignored' })
  expect(request.mock.calls.map(c => c[1])).toEqual(['/owner/step-up/request', '/owner/handover-cases/2/halt'])
  expect(request.mock.calls[1][2]).toEqual({ reason: 'Still active', otpCode: '123456' })
  await expect(api.haltCase('2', { reason: '', otpCode: 'abc' })).rejects.toMatchObject({ status: 400 })
})
