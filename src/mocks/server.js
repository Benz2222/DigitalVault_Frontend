import { setupServer } from 'msw/node'
import { handlers } from './handlers'
import { executorHandlers } from './handlers/executorHandlers'

// Dùng cho Vitest.
// Handler Executor đăng ký riêng ở đây (không sửa handlers.js để tránh xung đột với nhánh khác)
// và phải đứng TRƯỚC: ownerHandlers trong handlers.js bắt mọi */api/v1/*.
export const server = setupServer(...executorHandlers, ...handlers)
