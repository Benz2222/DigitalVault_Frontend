import { useState } from 'react'
import { Lock, Mail } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { translateApiError } from '../../utils/apiErrors'
import { collectErrors, validateEmail, validateLoginPassword } from '../../utils/validators'
import Alert from '../common/Alert'
import TextField from '../common/TextField'

const LOGIN_ERRORS = { 401: 'Email hoặc mật khẩu không đúng.' }

/**
 * onSuccess(user) khi vào thẳng; onChallenge(challenge, email) khi BE yêu cầu 2FA (202).
 */
export default function LoginForm({ onSuccess, onChallenge, onForgot, onRegister }) {
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: '' }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const found = collectErrors({
      email: () => validateEmail(form.email),
      password: () => validateLoginPassword(form.password),
    })
    setErrors(found)
    setServerError('')
    if (Object.keys(found).length) return
    setSubmitting(true)
    try {
      const result = await login(form.email, form.password)
      if (result.challenge) onChallenge?.(result.challenge, form.email.trim())
      else onSuccess?.(result.user)
    } catch (err) {
      setServerError(translateApiError(err, LOGIN_ERRORS))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Đăng nhập">
      <Alert>{serverError}</Alert>
      <TextField
        label="Email"
        type="email"
        icon={Mail}
        autoComplete="username"
        placeholder="ten@email.com"
        value={form.email}
        onChange={set('email')}
        error={errors.email}
      />
      <TextField
        label="Mật khẩu"
        type="password"
        icon={Lock}
        autoComplete="current-password"
        placeholder="Nhập mật khẩu"
        value={form.password}
        onChange={set('password')}
        error={errors.password}
      />
      <div className="text-end" style={{ margin: '-6px 0 20px' }}>
        <button type="button" className="av-link-btn fs-14" onClick={onForgot}>Quên mật khẩu?</button>
      </div>
      <button type="submit" className="av-btn is-block" disabled={submitting}>
        {submitting ? 'Đang đăng nhập…' : 'Đăng nhập'}
      </button>
      <div className="av-divider" />
      <p className="text-center av-muted mb-0">
        Chưa có tài khoản?{' '}
        <button type="button" className="av-link-btn" onClick={onRegister}>Tạo tài khoản mới</button>
      </p>
    </form>
  )
}
