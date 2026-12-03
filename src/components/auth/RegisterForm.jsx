import { useState } from 'react'
import { Lock, Mail, User } from 'lucide-react'
import * as authApi from '../../callapi/authApi'
import { translateApiError, translateFieldErrors } from '../../utils/apiErrors'
import {
  LIMITS, collectErrors, toRegisterInput, validateConfirmPassword, validateEmail, validateFullName,
  validateNewPassword, validateOtp,
} from '../../utils/validators'
import Alert from '../common/Alert'
import TextField from '../common/TextField'
import PasswordRules from './PasswordRules'

const EMPTY = { fullName: '', email: '', password: '', confirmPassword: '', agree: false }
const REGISTER_ERRORS = { 409: 'Email này đã được sử dụng.' }
const OTP_ERRORS = { 400: 'Mã không đúng hoặc đã hết hạn.' }

/**
 * Đăng ký 2 bước theo BE /api/v1:
 *  1. POST /auth/register { fullName, email, password } → BE gửi mã về email
 *  2. POST /auth/verify-email { email, code } (gửi lại: /auth/resend-verification)
 * verifyEmail: email cần xác nhận (vd đăng nhập báo chưa xác nhận) → mở thẳng bước 2.
 * onStepChange(step) để trang hiển thị bước hiện tại; onRegistered({ email }) khi xác nhận xong.
 */
export default function RegisterForm({ verifyEmail, onStepChange, onRegistered }) {
  const [step, setStepState] = useState(verifyEmail ? 2 : 1)
  const [form, setForm] = useState(verifyEmail ? { ...EMPTY, email: verifyEmail } : EMPTY)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [info, setInfo] = useState('')
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)

  const email = form.email.trim()

  const setStep = (n) => {
    setStepState(n)
    onStepChange?.(n)
  }

  const set = (field) => (e) => {
    const value = field === 'agree' ? e.target.checked : e.target.value
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((er) => ({ ...er, [field]: '' }))
  }

  const submitInfo = async (e) => {
    e.preventDefault()
    const found = collectErrors({
      fullName: () => validateFullName(form.fullName),
      email: () => validateEmail(form.email),
      password: () => validateNewPassword(form.password),
      confirmPassword: () => validateConfirmPassword(form.password, form.confirmPassword),
      agree: () => (form.agree ? '' : 'Bạn cần đồng ý với điều khoản sử dụng.'),
    })
    setErrors(found)
    setServerError('')
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      await authApi.register(toRegisterInput(form))
      setInfo('')
      setStep(2)
    } catch (err) {
      const fieldErrors = translateFieldErrors(err)
      if (Object.keys(fieldErrors).length) setErrors(fieldErrors)
      setServerError(translateApiError(err, REGISTER_ERRORS))
    } finally {
      setBusy(false)
    }
  }

  const submitOtp = async (e) => {
    e.preventDefault()
    const msg = validateOtp(code)
    setErrors({ code: msg })
    setServerError('')
    if (msg) return
    setBusy(true)
    try {
      await authApi.verifyEmail(email, code.trim())
      onRegistered?.({ email })
    } catch (err) {
      setServerError(translateApiError(err, OTP_ERRORS))
      setBusy(false)
    }
  }

  const resendOtp = async () => {
    setBusy(true)
    setServerError('')
    setInfo('')
    try {
      await authApi.resendVerification(email)
      setCode('')
      setInfo('Đã gửi mã mới tới email của bạn.')
    } catch (err) {
      setServerError(translateApiError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Alert>{serverError}</Alert>
      <Alert variant="success">{info}</Alert>

      {step === 1 ? (
        <form onSubmit={submitInfo} noValidate aria-label="Đăng ký">
          <TextField label="Họ và tên" mark="required" icon={User} maxLength={LIMITS.fullName}
            placeholder="Nguyễn Văn A" value={form.fullName}
            onChange={set('fullName')} error={errors.fullName} autoComplete="name" />
          <TextField label="Email" mark="required" type="email" icon={Mail} maxLength={LIMITS.email}
            placeholder="ten@email.com" value={form.email}
            onChange={set('email')} error={errors.email} autoComplete="email" />
          <TextField label="Mật khẩu" mark="required" type="password" icon={Lock} maxLength={LIMITS.passwordMax}
            value={form.password} onChange={set('password')} error={errors.password} autoComplete="new-password" />
          <PasswordRules value={form.password} />
          <TextField label="Nhập lại mật khẩu" mark="required" type="password" icon={Lock} maxLength={LIMITS.passwordMax}
            value={form.confirmPassword} onChange={set('confirmPassword')} error={errors.confirmPassword}
            autoComplete="new-password" />

          <label className="av-check">
            <input type="checkbox" checked={form.agree} onChange={set('agree')} />
            <span>Tôi đồng ý với điều khoản sử dụng và chính sách bảo mật.</span>
          </label>
          {errors.agree && <div className="av-error">{errors.agree}</div>}
          <button type="submit" className="av-btn is-block mt-4" disabled={busy}>{busy ? 'Đang gửi mã…' : 'Tiếp tục'}</button>
        </form>
      ) : (
        <form onSubmit={submitOtp} noValidate aria-label="Xác nhận email">
          <p className="av-muted">Nhập mã vừa gửi tới <b>{email}</b>.</p>
          <TextField label="Mã xác nhận" inputMode="numeric" autoComplete="one-time-code" maxLength={8}
            placeholder="------" inputClassName="is-otp" value={code} error={errors.code} autoFocus
            onChange={(e) => {
              setCode(e.target.value.replace(/\D/g, ''))
              setErrors({})
            }} />
          <p className="av-muted">
            Chưa nhận được mã?{' '}
            <button type="button" className="av-link-btn" onClick={resendOtp} disabled={busy}>Gửi lại mã</button>
          </p>
          <div className="av-actions">
            {!verifyEmail && (
              <button type="button" className="av-ghost-btn" onClick={() => setStep(1)} disabled={busy}>Quay lại</button>
            )}
            <button type="submit" className="av-btn" disabled={busy}>{busy ? 'Đang xác nhận…' : 'Xác nhận email'}</button>
          </div>
        </form>
      )}
    </>
  )
}
