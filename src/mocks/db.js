// "Database" giả cho MSW. Lưu trong localStorage để dữ liệu (vd tài khoản vừa đăng ký) còn sau F5.
// Chỉ dùng khi VITE_USE_MOCK=true. Không dùng cho BE thật.
const STORAGE_KEY = 'aeterna.mock.db'
const VERSION = 1

export const DEMO_PASSWORD = 'Owner@123456'
export const DEMO_OTP = '123456'

function seed() {
  const base = { password: DEMO_PASSWORD, status: 'Active', phone: null, identityNumber: null, twoFactorEnabled: false }
  return {
    version: VERSION,
    nextUserId: 7,
    users: [
      { ...base, userId: 1, fullName: 'Nguyễn Văn Chủ', email: 'owner@example.com', roles: ['Owner'], twoFactorEnabled: true },
      { ...base, userId: 2, fullName: 'Trần Thi Hành', email: 'executor@example.com', roles: ['Executor'] },
      { ...base, userId: 3, fullName: 'Lê Thẩm Định', email: 'verifier@example.com', roles: ['LegalVerifier'] },
      { ...base, userId: 4, fullName: 'Phạm Thụ Hưởng', email: 'beneficiary@example.com', roles: ['Beneficiary'] },
      { ...base, userId: 5, fullName: 'Quản Trị Viên', email: 'admin@example.com', roles: ['Admin'] },
      { ...base, userId: 6, fullName: 'Đa Vai Trò', email: 'multi@example.com', roles: ['Owner', 'Executor'] },
      { ...base, userId: 99, fullName: 'Tài Khoản Khóa', email: 'locked@example.com', roles: ['Owner'], status: 'Locked' },
    ],
    // token → userId
    accessTokens: {},
    refreshTokens: {},
    // challengeId → { type, userId | pending registration, expiresAt }
    challenges: {},
    // email → resetToken
    resetTokens: {},
  }
}

function hasStorage() {
  try {
    return typeof window !== 'undefined' && !!window.localStorage
  } catch {
    return false
  }
}

let state = null

function load() {
  if (state) return state
  if (hasStorage()) {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY))
      if (saved?.version === VERSION) {
        state = saved
        return state
      }
    } catch {
      /* dữ liệu hỏng → seed lại */
    }
  }
  state = seed()
  return state
}

export function db() {
  return load()
}

export function persist() {
  if (hasStorage()) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(load()))
}

/** Dùng trong test để có dữ liệu sạch. */
export function resetDb() {
  state = seed()
  if (hasStorage()) window.localStorage.removeItem(STORAGE_KEY)
}

export function randomId(len = 32) {
  const chars = 'abcdef0123456789'
  let out = ''
  for (let i = 0; i < len; i += 1) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}
