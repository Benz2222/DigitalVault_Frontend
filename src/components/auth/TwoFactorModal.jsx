import { useState } from 'react'
import * as authApi from '../../callapi/authApi'
import { useAuth } from '../../hooks/useAuth'
import { translateApiError } from '../../utils/apiErrors'
import { validateOtp } from '../../utils/validators'
import Alert from '../common/Alert'
import AvModal from '../common/AvModal'
import TextField from '../common/TextField'

const TWO_FA_ERRORS = { 400: 'Mã không đúng hoặc đã hết hạn. Hãy thử lại hoặc bấm "Gửi lại mã".' }

/** challenge: LoginChallengeDto { challengeId, method, expiresAt } */
export default function TwoFactorModal({ show, challenge, email, onHide, onSuccess }) {
  const { verifyTwoFactor } = useAuth()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const [current, setCurrent] = useState(challenge)
  const [shownFor, setShownFor] = useState(challenge)

  // Challenge mới từ lần đăng nhập mới → reset form (điều chỉnh state khi prop đổi, không dùng effect).
  if (challenge !== shownFor) {
    setShownFor(challenge)
    setCurrent(challenge)
    setCode('')
    setError('')
    setInfo('')
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const msg = validateOtp(code)
    setError(msg)
    setInfo('')
    if (msg || !current) return
    setBusy(true)
    try {
      const user = await verifyTwoFactor(current.challengeId, code)
      onSuccess?.(user)
    } catch (err) {
      setError(translateApiError(err, TWO_FA_ERRORS))
    } finally {
      setBusy(false)
    }
  }

  const onResend = async () => {
    if (!current) return
    setBusy(true)
    setError('')
    try {
      const next = await authApi.resendTwoFactor(current.challengeId)
      setCurrent(next)
      setInfo('Đã gửi mã mới tới email của bạn.')
    } catch (err) {
      setError(translateApiError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AvModal
      show={show}
      onHide={onHide}
      size="sm"
      title="Nhập mã xác thực"
      subtitle={`Chúng tôi vừa gửi mã gồm 6 chữ số tới ${email || 'email của bạn'}.`}
    >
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
        </p>
      </form>
    </AvModal>
  )
}
