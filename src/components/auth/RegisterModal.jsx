import { useState } from 'react'
import { ChevronDown, ChevronUp, Lock, Mail, User } from 'lucide-react'
import * as authApi from '../../callapi/authApi'
import { translateApiError } from '../../utils/apiErrors'
import {
  LIMITS, collectErrors, toRegisterInput, validateConfirmPassword, validateEmail, validateFullName,
  validateIdentityNumber, validateNewPassword, validateOtp, validatePhone,
} from '../../utils/validators'
import Alert from '../common/Alert'
import AvModal from '../common/AvModal'
import TextField from '../common/TextField'
import PasswordRules from './PasswordRules'

const EMPTY = { fullName: '', email: '', phone: '', identityNumber: '', password: '', confirmPassword: '', agree: false }
const REGISTER_ERRORS = { 409: 'Email này đã được sử dụng.' }

/** Đăng ký 2 bước: register/request (gửi OTP) → register/confirm. */
export default function RegisterModal({ show, onHide, onRegistered }) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(EMPTY)
  const [showMore, setShowMore] = useState(false)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [challenge, setChallenge] = useState(null)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)

  const reset = () => {
    setStep(1)
    setForm(EMPTY)
    setShowMore(false)
    setErrors({})
    setServerError('')
    setChallenge(null)
    setCode('')
  }

  const close = () => {
    reset()
    onHide?.()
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
      phone: () => validatePhone(form.phone),
      identityNumber: () => validateIdentityNumber(form.identityNumber),
      password: () => validateNewPassword(form.password),
      confirmPassword: () => validateConfirmPassword(form.password, form.confirmPassword),
      agree: () => (form.agree ? '' : 'Bạn cần đồng ý với điều khoản sử dụng.'),
    })
    setErrors(found)
    setServerError('')
    // Lỗi nằm ở phần thông tin thêm → mở phần đó để người dùng thấy.
    if (found.phone || found.identityNumber) setShowMore(true)
    if (Object.keys(found).length) return
    setBusy(true)
    try {
      setChallenge(await authApi.requestRegister(toRegisterInput(form)))
      setStep(2)
    } catch (err) {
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
      const created = await authApi.confirmRegister(challenge.challengeId, code.trim())
      reset()
      onRegistered?.(created)
    } catch (err) {
      setServerError(translateApiError(err, { ...REGISTER_ERRORS, 400: 'Mã không đúng hoặc đã hết hạn.' }))
    } finally {
      setBusy(false)
    }
  }

  const resendOtp = async () => {
    setBusy(true)
    setServerError('')
    try {
      setChallenge(await authApi.requestRegister(toRegisterInput(form)))
      setCode('')
    } catch (err) {
      setServerError(translateApiError(err, REGISTER_ERRORS))
    } finally {
      setBusy(false)
    }
  }

  return (
    <AvModal
      show={show}
      onHide={close}
      title="Tạo tài khoản"
      subtitle={step === 1 ? 'Chỉ mất khoảng 1 phút.' : `Nhập mã gồm 6 chữ số vừa gửi tới ${form.email.trim()}.`}
    >
      <div className="av-step-label">Bước {step}/2: {step === 1 ? 'Thông tin tài khoản' : 'Xác nhận email'}</div>
      <div className="av-steps" aria-hidden="true">
        <span className="is-done" />
        <span className={step === 2 ? 'is-done' : ''} />
      </div>
      <Alert>{serverError}</Alert>

      {step === 1 ? (
        <form onSubmit={submitInfo} noValidate aria-label="Đăng ký">
          <TextField label="Họ và tên" mark="required" icon={User} maxLength={LIMITS.fullName}
            placeholder="Nguyễn Văn A" value={form.fullName}
            onChange={set('fullName')} error={errors.fullName} autoComplete="name" />
          <TextField label="Email" mark="required" type="email" icon={Mail} maxLength={LIMITS.email}
            placeholder="ten@email.com" value={form.email}
            onChange={set('email')} error={errors.email} autoComplete="email" />
          <TextField label="Mật khẩu" mark="required" type="password" icon={Lock} value={form.password}
            onChange={set('password')} error={errors.password} autoComplete="new-password" />
          <PasswordRules value={form.password} />
          <TextField label="Nhập lại mật khẩu" mark="required" type="password" icon={Lock} value={form.confirmPassword}
            onChange={set('confirmPassword')} error={errors.confirmPassword} autoComplete="new-password" />

          <button type="button" className="av-link-btn d-inline-flex align-items-center gap-1 mb-3"
            onClick={() => setShowMore((v) => !v)} aria-expanded={showMore}>
            {showMore ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            Thông tin thêm (không bắt buộc)
          </button>
          {showMore && (
            <>
              <TextField label="Số điện thoại" maxLength={LIMITS.phone} value={form.phone} inputMode="tel"
                placeholder="0901 234 567" onChange={set('phone')} error={errors.phone} autoComplete="tel" />
              <TextField label="Số CCCD" maxLength={20} inputMode="numeric" placeholder="12 chữ số"
                value={form.identityNumber} onChange={set('identityNumber')} error={errors.identityNumber} />
            </>
          )}

          <label className="av-check">
            <input type="checkbox" checked={form.agree} onChange={set('agree')} />
            <span>Tôi đồng ý với điều khoản sử dụng và chính sách bảo mật.</span>
          </label>
          {errors.agree && <div className="av-error">{errors.agree}</div>}
          <div className="av-actions mt-4">
            <button type="button" className="av-ghost-btn" onClick={close}>Huỷ</button>
            <button type="submit" className="av-btn" disabled={busy}>{busy ? 'Đang gửi mã…' : 'Tiếp tục'}</button>
          </div>
        </form>
      ) : (
        <form onSubmit={submitOtp} noValidate aria-label="Xác nhận OTP đăng ký">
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
            <button type="button" className="av-ghost-btn" onClick={() => setStep(1)} disabled={busy}>Quay lại</button>
            <button type="submit" className="av-btn" disabled={busy}>{busy ? 'Đang tạo…' : 'Tạo tài khoản'}</button>
          </div>
        </form>
      )}
    </AvModal>
  )
}
