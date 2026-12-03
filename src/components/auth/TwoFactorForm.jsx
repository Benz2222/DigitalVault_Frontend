import { useState } from 'react'
import * as authApi from '../../callapi/authApi'
import { useAuth } from '../../hooks/useAuth'
import { translateApiError } from '../../utils/apiErrors'
import { isAppMethod } from '../../utils/twoFactor'
import { normalizeTwoFactorCode, validateTwoFactorCode } from '../../utils/validators'
import Alert from '../common/Alert'
import TextField from '../common/TextField'

/**
 * Bước nhập mã 2FA ngay trong thẻ đăng nhập.
 * challenge: TwoFactorChallengeResponse { challengeId, method }. Đăng nhập xong AuthContext tự chuyển trang.
 */
export default function TwoFactorForm({ challenge, onBack }) {
  const { verifyTwoFactor } = useAuth()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    const msg = validateTwoFactorCode(code)
    setError(msg)
    setInfo('')
    if (msg) return
    setBusy(true)
    try {
      await verifyTwoFactor(challenge.challengeId, code)
    } catch (err) {
      setError(translateApiError(err))
      setBusy(false)
    }
  }

  const onResend = async () => {
    setBusy(true)
    setError('')
    try {
      await authApi.resendTwoFactor(challenge.challengeId)
      setInfo('Đã gửi mã mới tới email của bạn.')
    } catch (err) {
      setError(translateApiError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Xác thực hai lớp">
      <Alert variant="success">{info}</Alert>
      <TextField
        label="Mã xác thực"
        autoComplete="one-time-code"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={32}
        placeholder="------"
        inputClassName="is-otp"
        value={code}
        onChange={(e) => {
          setCode(normalizeTwoFactorCode(e.target.value))
          setError('')
        }}
        error={error}
        autoFocus
      />
      <p className="av-muted fs-14" style={{ margin: '-8px 0 16px' }}>
        Không nhận được mã hoặc mất thiết bị? Nhập <b>mã khôi phục</b> (dạng ABCDE-23456).
      </p>
      <button type="submit" className="av-btn is-block" disabled={busy}>
        {busy ? 'Đang kiểm tra…' : 'Xác nhận'}
      </button>
      <p className="text-center av-muted mt-3 mb-0">
        {!isAppMethod(challenge.method) && (
          <>
            Chưa nhận được mã?{' '}
            <button type="button" className="av-link-btn" onClick={onResend} disabled={busy}>Gửi lại mã</button>
            {' · '}
          </>
        )}
        <button type="button" className="av-link-btn" onClick={onBack} disabled={busy}>Dùng tài khoản khác</button>
      </p>
    </form>
  )
}
