import axios from 'axios'
import { clearSession, getAccessToken, getRefreshToken, saveTokens } from '../utils/tokenStorage'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'
export const SESSION_EXPIRED_EVENT = 'aeterna:session-expired'

/** Lỗi API đã chuẩn hóa. status = 0 khi mất kết nối / timeout. */
export class ApiError extends Error {
  constructor(status, message, data) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

/** Lấy câu thông báo từ các kiểu body lỗi BE có thể trả (message / ProblemDetails / ModelState). */
export function extractErrorMessage(data) {
  if (!data) return ''
  if (typeof data === 'string') return data
  if (typeof data.message === 'string' && data.message) return data.message
  if (typeof data.detail === 'string' && data.detail) return data.detail
  if (data.errors && typeof data.errors === 'object') {
    const first = Object.values(data.errors).flat().find((m) => typeof m === 'string')
    if (first) return first
  }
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

const MUTATING = new Set(['post', 'put', 'patch', 'delete'])
// Các endpoint auth không cần (và không được) tự refresh khi 401.
const NO_REFRESH = /\/auth\/(login|register|refresh-token|2fa|forgot-password|reset-password)/

const axiosClient = axios.create({ baseURL: API_BASE_URL, timeout: 30000 })

axiosClient.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  if (MUTATING.has((config.method || 'get').toLowerCase())) {
    config.headers['X-Vault-Request'] = '1' // header chống CSRF
  }
  return config
})

// Refresh token chỉ chạy MỘT lần dù nhiều request cùng nhận 401.
let refreshPromise = null

export function refreshAccessToken() {
  const refreshToken = getRefreshToken()
  if (!refreshToken) return Promise.reject(new ApiError(401, ''))
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${API_BASE_URL}/auth/refresh-token`, { refreshToken }, {
        timeout: 30000,
        headers: { 'X-Vault-Request': '1' },
      })
      .then((res) => saveTokens(res.data))
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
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
      original._retried = true
      try {
        const session = await refreshAccessToken()
        original.headers.Authorization = `Bearer ${session.accessToken}`
        return axiosClient(original)
      } catch {
        expireSession()
      }
    }
    return Promise.reject(toApiError(error))
  },
)

export default axiosClient
