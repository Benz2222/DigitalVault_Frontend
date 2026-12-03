import { authHandlers } from './handlers/authHandlers'
import { beneficiaryHandlers } from './handlers/beneficiaryHandlers'
import { notificationHandlers } from './handlers/notificationHandlers'

// Gom handler theo nhóm tag của swagger.
export const handlers = [...authHandlers, ...notificationHandlers, ...beneficiaryHandlers]
