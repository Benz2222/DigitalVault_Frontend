// Vai trò BE và cổng tương ứng. Thứ tự = ưu tiên khi tài khoản có nhiều vai trò.
export const ROLES = Object.freeze({
  ADMIN: 'Admin',
  LEGAL: 'LegalVerifier',
  EXECUTOR: 'Executor',
  OWNER: 'Owner',
  BENEFICIARY: 'Beneficiary',
})

export const ROLE_INFO = Object.freeze({
  Admin: { label: 'Quản trị viên', prefix: '/admin', home: '/admin/users', priority: 1 },
  LegalVerifier: { label: 'Người thẩm định pháp lý', prefix: '/verifier', home: '/verifier/pending', priority: 2 },
  Executor: { label: 'Người thi hành', prefix: '/executor', home: '/executor/orders', priority: 3 },
  Owner: { label: 'Chủ sở hữu', prefix: '/owner', home: '/owner/assets', priority: 4 },
  Beneficiary: { label: 'Người thụ hưởng', prefix: '/beneficiary', home: '/beneficiary/assets', priority: 5 },
})

/** Chỉ giữ vai trò FE biết, sắp theo ưu tiên. */
export function sortRoles(roles) {
  if (!Array.isArray(roles)) return []
  return [...new Set(roles)]
    .filter((r) => ROLE_INFO[r])
    .sort((a, b) => ROLE_INFO[a].priority - ROLE_INFO[b].priority)
}

export function roleLabel(role) {
  return ROLE_INFO[role]?.label ?? role
}

/** Vai trò sở hữu đường dẫn (vd '/owner/assets' → 'Owner'), không khớp → null. */
export function roleForPath(pathname) {
  if (typeof pathname !== 'string') return null
  const found = Object.entries(ROLE_INFO).find(
    ([, info]) => pathname === info.prefix || pathname.startsWith(`${info.prefix}/`),
  )
  return found ? found[0] : null
}

/**
 * Trang đích sau đăng nhập.
 * - Có `preferredRole` hợp lệ → cổng đó.
 * - Có `from` (trang bị chặn trước đó) thuộc vai trò người dùng có → quay lại đó.
 * - Còn lại → cổng có ưu tiên cao nhất.
 */
export function homePathFor(roles, { preferredRole, from } = {}) {
  const sorted = sortRoles(roles)
  if (sorted.length === 0) return '/'
  if (from) {
    const fromRole = roleForPath(from)
    if (fromRole && sorted.includes(fromRole)) return from
  }
  if (preferredRole && sorted.includes(preferredRole)) return ROLE_INFO[preferredRole].home
  return ROLE_INFO[sorted[0]].home
}
