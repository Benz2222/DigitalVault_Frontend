import { afterEach, expect, it, vi } from 'vitest'
import configure from '../../../vite.config.js'

afterEach(() => vi.unstubAllEnvs())
it('keeps TLS certificate validation enabled for the development proxy', () => {
  vi.stubEnv('VITE_USE_MOCK', 'false')
  const config = configure({ mode: 'test' })
  expect(config.server.proxy['/api'].secure).toBe(true)
})

it('does not forward any Mock Mode API request to Render even if MSW is unavailable', () => {
  vi.stubEnv('VITE_USE_MOCK', 'true')
  expect(configure({ mode: 'test' }).server.proxy).toEqual({})
})

it('defaults an absent mode flag to Mock Mode', async () => {
  vi.stubEnv('VITE_USE_MOCK', undefined)
  vi.resetModules()
  expect((await import('../env')).USE_MOCK).toBe(true)
})

it('blocks restored mock sessions and the legacy refresh route before remote forwarding', () => {
  vi.stubEnv('VITE_USE_MOCK', 'false')
  const { bypass } = configure({ mode: 'test' }).server.proxy['/api']
  expect(bypass({ url: '/api/v1/me', headers: { authorization: 'Bearer mock-access-fixture' } })).toBe(false)
  expect(bypass({ url: '/api/v1/auth/refresh', headers: {} })).toBeUndefined()
  expect(bypass({ url: '/api/v1/me', headers: {} })).toBeUndefined()
})
