import axios from 'axios'
import { clearSession, getAccessToken, getRefreshToken, getSessionRevision, saveTokens } from '../utils/tokenStorage'

// BE thật: https://digitalvault-api-latest-1.onrender.com (swagger /api/v1). FE luôn gọi đường dẫn tương đối,
// dev đi qua proxy của Vite, Vercel đi qua rewrite trong vercel.json → không vướng CORS.
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'
export const SESSION_EXPIRED_EVENT = 'aeterna:session-expired'

/**
 * Lỗi API đã chuẩn hóa.
 * status = 0 khi mất kết nối / timeout; code = mã lỗi BE (vd INVALID_CREDENTIALS);
 * fieldErrors = { field: [câu lỗi] } khi BE trả VALIDATION_FAILED.
 */
export class ApiError extends Error {
  constructor(status, message, data) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
    this.code = typeof data?.code === 'string' ? data.code : ''
    this.fieldErrors = data?.errors && typeof data.errors === 'object' ? data.errors : {}
  }
}

/** Lấy câu thông báo từ body lỗi BE (ProblemDetails: detail / errors / title). */
export function extractErrorMessage(data) {
  if (!data) return ''
  if (typeof data === 'string') return data
  if (typeof data.message === 'string' && data.message) return data.message
  if (data.errors && typeof data.errors === 'object') {
    const first = Object.values(data.errors).flat().find((m) => typeof m === 'string')
    if (first) return first
  }
  if (typeof data.detail === 'string' && data.detail) return data.detail
  if (typeof data.title === 'string') return data.title
  return ''
}

export function toApiError(error) {
  if (error instanceof ApiError) return error
  if (error?.response) {
    const { status, data } = error.response
    return new ApiError(status, extractErrorMessage(data), data)
  }
  return new ApiError(0, '', null)
}

// Các endpoint auth không cần (và không được) tự refresh khi 401.
const NO_REFRESH = /\/auth\/(login|register|verify-email|resend-verification|refresh|logout|2fa|google|password)/

const axiosClient = axios.create({ baseURL: API_BASE_URL, timeout: 30000 })

axiosClient.interceptors.request.use((config) => {
  config._sessionRevision = getSessionRevision()
  const token = getAccessToken()
  if (token && !config.headers.Authorization) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Refresh token chỉ chạy MỘT lần dù nhiều request cùng nhận 401.
let refreshPromise = null

/** POST /auth/refresh { refreshToken } → TokenResponse */
export function refreshAccessToken() {
  const refreshToken = getRefreshToken()
  const revision = getSessionRevision()
  if (!refreshToken) return Promise.reject(new ApiError(401, ''))
  if (!refreshPromise || refreshPromise.revision !== revision) {
    const entry = { revision }
    entry.promise = axios
      .post(`${API_BASE_URL}/auth/refresh`, { refreshToken }, { timeout: 30000 })
      .then((res) => {
        if (getSessionRevision() !== revision || getRefreshToken() !== refreshToken) throw new ApiError(401, 'Phiên đăng nhập đã thay đổi.')
        return saveTokens(res.data, { sameSession: true })
      })
      .finally(() => {
        if (refreshPromise === entry) refreshPromise = null
      })
    refreshPromise = entry
  }
  return refreshPromise.promise
}

function expireSession() {
  clearSession()
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
}

axiosClient.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    const status = error.response?.status
    if (status === 401 && original && !original._retried && !NO_REFRESH.test(original.url || '')) {
      const revision = original._sessionRevision
      if (revision !== getSessionRevision()) return Promise.reject(toApiError(error))
      original._retried = true
      const currentToken = getAccessToken()
      if (currentToken && original.headers.Authorization !== `Bearer ${currentToken}`) {
        original.headers.Authorization = `Bearer ${currentToken}`
        return axiosClient(original)
      }
      try {
        const session = await refreshAccessToken()
        original.headers.Authorization = `Bearer ${session.accessToken}`
        return axiosClient(original)
      } catch {
        if (revision === getSessionRevision()) expireSession()
      }
    }
    return Promise.reject(toApiError(error))
  },
)

export default axiosClient
