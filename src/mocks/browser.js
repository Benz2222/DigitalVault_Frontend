import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'
import { executorHandlers } from './handlers/executorHandlers'

// Executor đứng trước: ownerHandlers trong handlers.js bắt mọi */api/v1/*.
export const worker = setupWorker(...executorHandlers, ...handlers)
