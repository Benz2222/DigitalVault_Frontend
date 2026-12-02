import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import AuthLayout from '../../components/auth/AuthLayout'
import GoogleButton from '../../components/auth/GoogleButton'
import RegisterForm from '../../components/auth/RegisterForm'
import LoadingScreen from '../../components/common/LoadingScreen'
import { useAuth } from '../../hooks/useAuth'
import { homePathFor } from '../../utils/roleRoutes'
import { getPortalPreference } from '../../utils/tokenStorage'

const STEPS = ['Nhập thông tin', 'Xác nhận email']

/** Trang đăng ký. Tạo xong → sang trang đăng nhập kèm thông báo. */
export default function RegisterPage() {
  const { status, user } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)

  if (status === 'checking') return <LoadingScreen />
  if (status === 'authenticated') {
    return <Navigate to={homePathFor(user.roles, { preferredRole: getPortalPreference() })} replace />
  }

  return (
    <AuthLayout
      kicker="Đăng ký"
      title="Tạo tài khoản AeternaVault."
      lead="Chỉ mất khoảng một phút. Chúng tôi sẽ gửi mã xác nhận tới email của bạn."
      aside={(
        <ol className="av-auth-steps" aria-label="Các bước đăng ký">
          {STEPS.map((label, i) => (
            <li key={label} className={step === i + 1 ? 'is-active' : ''} aria-current={step === i + 1 ? 'step' : undefined}>
              <span aria-hidden="true">{i + 1}</span>
              {label}
            </li>
          ))}
        </ol>
      )}
    >
      <h2 className="av-auth-card-title">{step === 1 ? 'Thông tin đăng ký' : 'Xác nhận email'}</h2>
      <RegisterForm
        onStepChange={setStep}
        onRegistered={(created) => navigate('/login', {
          state: { notice: `Tạo tài khoản ${created.email} thành công. Mời bạn đăng nhập.` },
        })}
      />
      {step === 1 && <GoogleButton label="Đăng ký với Google" />}
      {step === 1 && (
        <p className="text-center av-muted mt-4 mb-0">
          Đã có tài khoản? <Link className="av-link-btn" to="/login">Đăng nhập</Link>
        </p>
      )}
    </AuthLayout>
  )
}
