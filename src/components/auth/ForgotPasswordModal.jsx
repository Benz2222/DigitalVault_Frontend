import { useState } from 'react'
import { Lock, Mail } from 'lucide-react'
import * as authApi from '../../callapi/authApi'
import { translateApiError } from '../../utils/apiErrors'
import {
  collectErrors, validateConfirmPassword, validateEmail, validateNewPassword, validateOtp,
} from '../../utils/validators'
import Alert from '../common/Alert'
import AvModal from '../common/AvModal'
import TextField from '../common/TextField'
import PasswordRules from './PasswordRules'

const STEPS = {
  1: { label: 'Nhập email', sub: 'Nhập email bạn dùng để đăng nhập, chúng tôi sẽ gửi mã xác nhận.' },
  2: { label: 'Nhập mã', sub: 'Nhập mã gồm 6 chữ số vừa gửi tới email của bạn.' },
  3: { label: 'Mật khẩu mới', sub: 'Đặt mật khẩu mới cho tài khoản.' },
}

/** 3 bước: forgot-password → forgot-password/verify-otp (nhận resetToken) → reset-password. */
export default function ForgotPasswordModal({ show, onHide, onDone }) {
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [pw, setPw] = useState({ newPassword: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  const close = () => {
    setStep(1)
    setEmail('')
    setCode('')
    setResetToken('')
    setPw({ newPassword: '', confirmPassword: '' })
    setErrors({})
    setServerError('')
    setInfo('')
    onHide?.()
  }

  const run = async (fn, overrides) => {
    setBusy(true)
    setServerError('')
    try {
      await fn()
    } catch (err) {
      setServerError(translateApiError(err, overrides))
    } finally {
      setBusy(false)
    }
  }

  const sendEmail = (e) => {
    e?.preventDefault()
    const msg = validateEmail(email)
    setErrors({ email: msg })
    if (msg) return
    run(async () => {
      const res = await authApi.forgotPassword(email.trim())
      setInfo(res?.message || 'Nếu email tồn tại, mã xác nhận đã được gửi.')
      setStep(2)
    })
  }

  const verifyCode = (e) => {
    e.preventDefault()
    const msg = validateOtp(code)
    setErrors({ code: msg })
    if (msg) return
    run(async () => {
      const res = await authApi.verifyResetOtp(email.trim(), code.trim())
      setResetToken(res.resetToken)
      setInfo('')
      setStep(3)
    }, { 400: 'Mã không đúng hoặc đã hết hạn.' })
  }

  const savePassword = (e) => {
    e.preventDefault()
    const found = collectErrors({
      newPassword: () => validateNewPassword(pw.newPassword),
      confirmPassword: () => validateConfirmPassword(pw.newPassword, pw.confirmPassword),
    })
    setErrors(found)
    if (Object.keys(found).length) return
    run(async () => {
      await authApi.resetPassword({ email: email.trim(), resetToken, ...pw })
      close()
      onDone?.()
    }, { 400: 'Phiên đổi mật khẩu đã hết hạn. Vui lòng làm lại từ đầu.' })
  }

  return (
    <AvModal show={show} onHide={close} size="sm" title="Lấy lại mật khẩu" subtitle={STEPS[step].sub}>
      <div className="av-step-label">Bước {step}/3: {STEPS[step].label}</div>
      <div className="av-steps" aria-hidden="true">
        {[1, 2, 3].map((s) => <span key={s} className={s <= step ? 'is-done' : ''} />)}
      </div>
      <Alert>{serverError}</Alert>
      <Alert variant="success">{info}</Alert>

      {step === 1 && (
        <form onSubmit={sendEmail} noValidate aria-label="Nhập email">
          <TextField label="Email" type="email" icon={Mail} placeholder="ten@email.com" value={email}
            error={errors.email} autoFocus onChange={(e) => { setEmail(e.target.value); setErrors({}) }} />
          <button type="submit" className="av-btn is-block" disabled={busy}>{busy ? 'Đang gửi…' : 'Gửi mã xác nhận'}</button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={verifyCode} noValidate aria-label="Nhập mã xác nhận">
          <TextField label="Mã xác nhận" inputMode="numeric" autoComplete="one-time-code" maxLength={8}
            placeholder="------" inputClassName="is-otp" value={code} error={errors.code} autoFocus
            onChange={(e) => { setCode(e.target.value.replace(/\D/g, '')); setErrors({}) }} />
          <button type="submit" className="av-btn is-block" disabled={busy}>{busy ? 'Đang kiểm tra…' : 'Tiếp tục'}</button>
          <p className="text-center av-muted mt-3 mb-0">
            Chưa nhận được mã?{' '}
            <button type="button" className="av-link-btn" onClick={() => sendEmail()} disabled={busy}>Gửi lại mã</button>
          </p>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={savePassword} noValidate aria-label="Đặt mật khẩu mới">
          <TextField label="Mật khẩu mới" type="password" icon={Lock} autoComplete="new-password"
            value={pw.newPassword} error={errors.newPassword}
            onChange={(e) => { setPw((p) => ({ ...p, newPassword: e.target.value })); setErrors({}) }} />
          <PasswordRules value={pw.newPassword} />
          <TextField label="Nhập lại mật khẩu mới" type="password" icon={Lock} autoComplete="new-password"
            value={pw.confirmPassword} error={errors.confirmPassword}
            onChange={(e) => { setPw((p) => ({ ...p, confirmPassword: e.target.value })); setErrors({}) }} />
          <button type="submit" className="av-btn is-block" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu mật khẩu mới'}</button>
        </form>
      )}
    </AvModal>
  )
}
