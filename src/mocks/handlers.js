import { authHandlers } from './handlers/authHandlers'

// Gom handler theo nhóm tag của swagger. Thêm nhóm mới (owner, executor…) khi làm tới.
export const handlers = [...authHandlers]
