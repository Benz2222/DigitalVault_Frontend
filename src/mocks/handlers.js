import { authHandlers } from './handlers/authHandlers'
import { notificationHandlers } from './handlers/notificationHandlers'
import { ownerBeneficiaryHandlers } from './handlers/ownerBeneficiaryHandlers'

// Gom handler theo nhóm tag của swagger.
export const handlers = [...authHandlers, ...notificationHandlers, ...ownerBeneficiaryHandlers]
