import { setupServer } from 'msw/node'
import { handlers } from './handlers'

// Dùng cho Vitest.
export const server = setupServer(...handlers)
