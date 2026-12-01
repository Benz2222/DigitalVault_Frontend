import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { HeartPulse, Lock, Scale } from 'lucide-react'
import ForgotPasswordModal from '../components/auth/ForgotPasswordModal'
import LoginForm from '../components/auth/LoginForm'
import RegisterModal from '../components/auth/RegisterModal'
import TwoFactorModal from '../components/auth/TwoFactorModal'
import Alert from '../components/common/Alert'
import LoadingScreen from '../components/common/LoadingScreen'
import Logo from '../components/common/Logo'
import MockNotice from '../components/common/MockNotice'
import { useAuth } from '../hooks/useAuth'
import { homePathFor } from '../utils/roleRoutes'
import { getPortalPreference } from '../utils/tokenStorage'

const FEATURES = [
  { icon: Lock, title: 'Lưu trữ an toàn', text: 'Tài sản và giấy tờ được mã hóa trước khi lưu.' },
  { icon: HeartPulse, title: 'Điểm danh định kỳ', text: 'Nếu bạn lâu không điểm danh, việc bàn giao sẽ tự bắt đầu.' },
  { icon: Scale, title: 'Bàn giao có pháp lý', text: 'Hồ sơ được thẩm định và ký số trước khi trao cho người thân.' },
]

export default function LandingPage() {
  const { status, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from
  const [modal, setModal] = useState(null) // 'register' | 'forgot' | '2fa'
  const [challenge, setChallenge] = useState(null)
  const [challengeEmail, setChallengeEmail] = useState('')
  const [notice, setNotice] = useState('')

  if (status === 'checking') return <LoadingScreen />
  if (status === 'authenticated' && modal === null) {
    return <Navigate to={homePathFor(user.roles, { from, preferredRole: getPortalPreference() })} replace />
  }

  const goHome = (u) => {
    setModal(null)
    navigate(homePathFor(u.roles, { from, preferredRole: getPortalPreference() }), { replace: true })
  }

  return (
    <div className="av-landing">
      <header className="av-landing-header">
        <Logo />
        <button type="button" className="av-ghost-btn is-sm" onClick={() => setModal('register')}>
          Tạo tài khoản
        </button>
      </header>

      <main className="av-landing-main">
        <section aria-labelledby="hero-title">
          <h1 id="hero-title" className="av-hero-title">Giữ gìn tài sản số và trao lại đúng người thân</h1>
          <p className="av-hero-lead">
            Ghi lại tài sản, chọn người được hưởng và người lo thủ tục. Mọi thứ được bàn giao an toàn khi đến lúc.
          </p>
          <ul className="av-feature-list">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li className="av-feature" key={title}>
                <span className="av-icon-tile"><Icon size={22} aria-hidden="true" /></span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="av-panel av-login-card" aria-labelledby="login-title">
          <h2 id="login-title">Đăng nhập</h2>
          <p className="av-card-sub">Chào mừng bạn quay lại.</p>
          <MockNotice>
            Đang chạy dữ liệu thử. Email: owner@example.com (có mã 2FA), executor@, verifier@, beneficiary@,
            admin@, multi@example.com · Mật khẩu: <b>Owner@123456</b> · Mã xác thực: <b>123456</b>
          </MockNotice>
          <Alert variant="success">{notice}</Alert>
          <LoginForm
            onSuccess={goHome}
            onChallenge={(c, email) => {
              setChallenge(c)
              setChallengeEmail(email)
              setModal('2fa')
            }}
            onForgot={() => setModal('forgot')}
            onRegister={() => setModal('register')}
          />
        </section>
      </main>

      <footer className="av-landing-footer">© {new Date().getFullYear()} AeternaVault</footer>

      <TwoFactorModal
        show={modal === '2fa'}
        challenge={challenge}
        email={challengeEmail}
        onHide={() => setModal(null)}
        onSuccess={goHome}
      />
      <RegisterModal
        show={modal === 'register'}
        onHide={() => setModal(null)}
        onRegistered={(u) => {
          setModal(null)
          setNotice(`Tạo tài khoản ${u.email} thành công. Mời bạn đăng nhập.`)
        }}
      />
      <ForgotPasswordModal
        show={modal === 'forgot'}
        onHide={() => setModal(null)}
        onDone={() => setNotice('Đã đổi mật khẩu. Mời bạn đăng nhập bằng mật khẩu mới.')}
      />
    </div>
  )
}
