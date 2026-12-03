// Mock-only verifier for synthetic accounts. Real authentication belongs to Backend.
async function digest(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 100000, hash: 'SHA-256' }, key, 256)
  return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, '0')).join('')
}
export async function setMockPassword(user, password) {
  user.mockPasswordSalt = crypto.randomUUID()
  user.mockPasswordHash = await digest(password, user.mockPasswordSalt)
  delete user.password
}
export async function matchesMockPassword(user, password) {
  if (!user || typeof password !== 'string') return false
  return user.mockPasswordHash ? await digest(password, user.mockPasswordSalt) === user.mockPasswordHash : user.password === password
}
export const hasMockPassword = user => Boolean(user.password || user.mockPasswordHash)
