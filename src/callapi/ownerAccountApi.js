import axiosClient, { ApiError } from './axiosClient'
import { getSessionRevision } from '../utils/tokenStorage'
import { validateNewPassword } from '../utils/validators'

async function request(method, path, data) {
  const revision = getSessionRevision()
  const response = await axiosClient.request({ method, url: '/me' + path, data })
  if (revision !== getSessionRevision()) throw Object.assign(new ApiError(401, 'Phiên đăng nhập đã thay đổi.'), { code: 'SESSION_CHANGED' })
  return response.data
}
const password = value => { const error = validateNewPassword(value); if (error) throw new ApiError(400, error); return value }

// Shared /me contracts, consumed only by Owner; no user ID, role or email can be edited.
export const ownerAccountApi = {
  updateProfile: input => {
    if (!input.fullName?.trim() || input.fullName.trim().length > 100 || (input.phone?.length ?? 0) > 20) return Promise.reject(new ApiError(400, 'Tên tối đa 100 ký tự, số điện thoại tối đa 20 ký tự.'))
    return request('put', '', { fullName: input.fullName.trim(), phone: input.phone?.trim() || null })
  },
  changePassword: input => request('put', '/password', { currentPassword: input.currentPassword, newPassword: password(input.newPassword) }),
  requestPasswordCode: () => request('post', '/password/request-code'),
  setPassword: input => request('post', '/password', { code: input.code, newPassword: password(input.newPassword) }),
  twoFactor: () => request('get', '/2fa'),
  setupTotp: currentPassword => request('post', '/2fa/totp/setup', { password: currentPassword || null }),
  enableTotp: code => request('post', '/2fa/totp/enable', { code }),
  setupEmail: () => request('post', '/2fa/email/setup'),
  enableEmail: code => request('post', '/2fa/email/enable', { code }),
  requestDisableCode: () => request('post', '/2fa/disable/request-code'),
  disableTwoFactor: (currentPassword, code) => request('post', '/2fa/disable', { password: currentPassword || null, code }),
  sessions: () => request('get', '/sessions'),
  revokeSession: sessionId => request('delete', '/sessions/' + encodeURIComponent(sessionId)),
}
