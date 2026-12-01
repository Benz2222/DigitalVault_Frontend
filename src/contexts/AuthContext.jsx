import { useCallback, useEffect, useMemo, useState } from 'react'
import * as authApi from '../callapi/authApi'
import { SESSION_EXPIRED_EVENT } from '../callapi/axiosClient'
import { sortRoles } from '../utils/roleRoutes'
import {
  clearPortalPreference, clearSession, getAccessToken, getRefreshToken, getSession, saveTokens,
} from '../utils/tokenStorage'
import { AuthContext } from './authContextInstance'

/**
 * status: 'checking' (đang khôi phục phiên sau F5) | 'authenticated' | 'anonymous'
 * user: MeDto { userId, fullName, email, roles, status }
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [status, setStatus] = useState(() => (getSession() ? 'checking' : 'anonymous'))
  // Vì sao phiên kết thúc: 'logout' (người dùng chủ động) → không ghi nhớ trang cũ để quay lại.
  const [endReason, setEndReason] = useState(null)

  // F5: còn token → gọi /auth/me để khôi phục người dùng.
  useEffect(() => {
    if (status !== 'checking') return undefined
    let cancelled = false
    authApi
      .getMe()
      .then((me) => {
        if (cancelled) return
        setUser({ ...me, roles: sortRoles(me.roles) })
        setStatus('authenticated')
      })
      .catch(() => {
        if (cancelled) return
        clearSession()
        setUser(null)
        setStatus('anonymous')
      })
    return () => {
      cancelled = true
    }
  }, [status])

  // axiosClient báo refresh thất bại → về trạng thái chưa đăng nhập.
  useEffect(() => {
    const onExpired = () => {
      setUser(null)
      setStatus('anonymous')
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired)
  }, [])

  const completeLogin = useCallback(async (tokens) => {
    saveTokens(tokens)
    const me = await authApi.getMe()
    const nextUser = { ...me, roles: sortRoles(me.roles?.length ? me.roles : tokens.roles) }
    setUser(nextUser)
    setStatus('authenticated')
    setEndReason(null)
    return nextUser
  }, [])

  /** Trả về { user } nếu vào thẳng, hoặc { challenge } nếu cần 2FA. */
  const login = useCallback(
    async (email, password) => {
      const result = await authApi.login(email.trim(), password)
      if (result.challenge) return { challenge: result.challenge }
      return { user: await completeLogin(result.tokens) }
    },
    [completeLogin],
  )

  const verifyTwoFactor = useCallback(
    async (challengeId, code) => {
      const tokens = await authApi.verifyTwoFactor(challengeId, code.trim())
      return completeLogin(tokens)
    },
    [completeLogin],
  )

  /**
   * Xóa phiên phía FE ngay rồi báo BE thu hồi token ở nền.
   * ProtectedRoute thấy endReason = 'logout' sẽ về trang chủ mà không ghi nhớ trang cũ.
   */
  const logout = useCallback(() => {
    const refreshToken = getRefreshToken()
    const accessToken = getAccessToken()
    clearSession()
    clearPortalPreference()
    setUser(null)
    setEndReason('logout')
    setStatus('anonymous')
    if (refreshToken) {
      // Đăng xuất phía FE vẫn hoàn tất dù BE lỗi.
      authApi.logout(refreshToken, accessToken).catch(() => {})
    }
  }, [])

  const value = useMemo(
    () => ({ user, status, endReason, isAuthenticated: status === 'authenticated', login, verifyTwoFactor, logout }),
    [user, status, endReason, login, verifyTwoFactor, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
