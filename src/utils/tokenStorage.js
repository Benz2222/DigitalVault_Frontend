// Phiên lưu trong sessionStorage: đóng tab là mất, mỗi tab một phiên riêng.
const KEY = 'aeterna.session'
const PORTAL_KEY = 'aeterna.portal'
let sessionRevision = 0
export const getSessionRevision = () => sessionRevision

function safeStorage() {
  try {
    return window.sessionStorage
  } catch {
    return null
  }
}

export function getSession() {
  const raw = safeStorage()?.getItem(KEY)
  if (!raw) return null
  try {
    const s = JSON.parse(raw)
    return s && typeof s.accessToken === 'string' ? s : null
  } catch {
    return null
  }
}

/** Lưu từ TokenResponse của BE: { accessToken, refreshToken, user: { id, roles, ... } }. */
export function saveTokens(tokenDto, { sameSession = false } = {}) {
  if (!sameSession) sessionRevision += 1
  const user = tokenDto.user ?? {}
  const session = {
    userId: user.id ?? tokenDto.userId ?? null,
    roles: user.roles ?? tokenDto.roles ?? [],
    accessToken: tokenDto.accessToken,
    refreshToken: tokenDto.refreshToken ?? null,
  }
  safeStorage()?.setItem(KEY, JSON.stringify(session))
  return session
}

export function getAccessToken() {
  return getSession()?.accessToken ?? null
}

export function getRefreshToken() {
  return getSession()?.refreshToken ?? null
}

export function clearSession() {
  sessionRevision += 1
  safeStorage()?.removeItem(KEY)
}

export function getPortalPreference() {
  return safeStorage()?.getItem(PORTAL_KEY) ?? null
}

export function setPortalPreference(role) {
  if (role) safeStorage()?.setItem(PORTAL_KEY, role)
}

export function clearPortalPreference() {
  safeStorage()?.removeItem(PORTAL_KEY)
}
