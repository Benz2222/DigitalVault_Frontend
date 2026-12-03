import { authHandlers } from './handlers/authHandlers'
import { ownerHandlers } from './handlers/ownerHandlers'
import { notificationHandlers } from './handlers/notificationHandlers'
import { ownerAccountHandlers } from './handlers/ownerAccountHandlers'

// Gom handler theo nhóm tag của swagger.
export const handlers = [...authHandlers, ...notificationHandlers, ...ownerAccountHandlers, ...ownerHandlers]
