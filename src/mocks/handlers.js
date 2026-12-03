import { authHandlers } from './handlers/authHandlers'
import { ownerHandlers } from './handlers/ownerHandlers'

// Gom handler theo nhóm tag của swagger. Thêm nhóm mới (owner, executor…) khi làm tới.
export const handlers = [...authHandlers, ...ownerHandlers]
