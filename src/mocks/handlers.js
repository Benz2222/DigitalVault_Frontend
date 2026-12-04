import { authHandlers } from './handlers/authHandlers'
import { beneficiaryHandlers } from './handlers/beneficiaryHandlers'
import { notificationHandlers } from './handlers/notificationHandlers'
import { ownerAccountHandlers } from './handlers/ownerAccountHandlers'
import { ownerHandlers } from './handlers/ownerHandlers'

// Gom handler theo nhóm tag của swagger.
// beneficiaryHandlers đứng trước vì ownerHandlers bắt mọi */api/v1/*.
export const handlers = [
  ...authHandlers,
  ...notificationHandlers,
  ...beneficiaryHandlers,
  ...ownerAccountHandlers,
  ...ownerHandlers,
]
