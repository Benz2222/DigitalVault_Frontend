import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { translateApiError } from '../../utils/apiErrors'
import { GOOGLE_CLIENT_ID, renderGoogleButton } from '../../utils/googleIdentity'
import Alert from '../common/Alert'

/**
 * Nút "Đăng nhập bằng Google" chính thức (Google Identity Services) → POST /auth/google { idToken }.
 * Vào thẳng: AuthContext chuyển sang "authenticated", trang tự điều hướng.
 * onChallenge(challenge) khi BE trả 202 (tài khoản bật 2FA).
 * text: 'continue_with' (trang đăng nhập) | 'signup_with' (trang đăng ký).
 */
export default function GoogleButton({ text = 'continue_with', onChallenge }) {
  const { loginWithGoogle } = useAuth()
  const slotRef = useRef(null)
  const [error, setError] = useState(GOOGLE_CLIENT_ID ? '' : 'Chưa cấu hình đăng nhập Google (thiếu VITE_GOOGLE_CLIENT_ID).')
  const [busy, setBusy] = useState(false)
  // Gọi lại onChallenge mới nhất mà không phải vẽ lại nút Google.
  const onChallengeRef = useRef(onChallenge)
  useEffect(() => {
    onChallengeRef.current = onChallenge
  }, [onChallenge])

  useEffect(() => {
    const slot = slotRef.current
    if (!GOOGLE_CLIENT_ID || !slot) return undefined
    let active = true

    const onCredential = async (idToken) => {
      if (!active) return
      if (!idToken) {
        setError('Không nhận được thông tin từ Google. Vui lòng thử lại.')
        return
      }
      setError('')
      setBusy(true)
      try {
        const result = await loginWithGoogle(idToken)
        if (result.challenge) onChallengeRef.current?.(result.challenge)
      } catch (err) {
        if (active) setError(translateApiError(err))
      } finally {
        if (active) setBusy(false)
      }
    }

    // Nút Google rộng tối đa 400px; lấy theo bề rộng thẻ chứa.
    const width = Math.max(200, Math.min(400, Math.round(slot.getBoundingClientRect().width) || 400))
    renderGoogleButton(slot, { text, width, onCredential }).catch(() => {
      if (active) setError('Không tải được nút Google. Kiểm tra kết nối mạng rồi tải lại trang.')
    })
    return () => {
      active = false
    }
  }, [text, loginWithGoogle])

  return (
    <div className="av-google">
      <div className="av-or" aria-hidden="true"><span>hoặc</span></div>
      <div ref={slotRef} className="av-google-slot" aria-busy={busy} />
      {busy && <p className="av-muted text-center mt-2 mb-0" role="status">Đang đăng nhập bằng Google…</p>}
      <div aria-live="polite">
        {error && <div className="mt-3"><Alert>{error}</Alert></div>}
      </div>
    </div>
  )
}
