import { useState } from 'react'
import * as authApi from '../../callapi/authApi'
import { useAuth } from '../../hooks/useAuth'
import { translateApiError } from '../../utils/apiErrors'
import { validateOtp } from '../../utils/validators'
import Alert from '../common/Alert'
import TextField from '../common/TextField'

const TWO_FA_ERRORS = { 400: 'Mã không đúng hoặc đã hết hạn. Hãy thử lại hoặc bấm "Gửi lại mã".' }

/**
 * Bước nhập mã 2FA ngay trong thẻ đăng nhập.
 * challenge: LoginChallengeDto { challengeId, method, expiresAt }. Đăng nhập xong AuthContext tự chuyển trang.
 */
export default function TwoFactorForm({ challenge, onBack }) {
  const { verifyTwoFactor } = useAuth()
  const [current, setCurrent] = useState(challenge)
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e) => {
    e.preventDefault()
    const msg = validateOtp(code)
    setError(msg)
    setInfo('')
    if (msg) return
    setBusy(true)
    try {
      await verifyTwoFactor(current.challengeId, code)
    } catch (err) {
      setError(translateApiError(err, TWO_FA_ERRORS))
      setBusy(false)
    }
  }

  const onResend = async () => {
    setBusy(true)
    setError('')
    try {
      setCurrent(await authApi.resendTwoFactor(current.challengeId))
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
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={8}
        placeholder="------"
        inputClassName="is-otp"
        value={code}
        onChange={(e) => {
          setCode(e.target.value.replace(/\D/g, ''))
          setError('')
        }}
        error={error}
        autoFocus
      />
      <button type="submit" className="av-btn is-block" disabled={busy}>
        {busy ? 'Đang kiểm tra…' : 'Xác nhận'}
      </button>
      <p className="text-center av-muted mt-3 mb-0">
        Chưa nhận được mã?{' '}
        <button type="button" className="av-link-btn" onClick={onResend} disabled={busy}>Gửi lại mã</button>
        {' · '}
        <button type="button" className="av-link-btn" onClick={onBack} disabled={busy}>Dùng tài khoản khác</button>
      </p>
    </form>
  )
}
