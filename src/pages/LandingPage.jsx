import { useRef, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Bell, FileSignature, HeartPulse, KeyRound, Lock, Plus, Scale, ShieldCheck, Users,
} from 'lucide-react'
import ForgotPasswordModal from '../components/auth/ForgotPasswordModal'
import LoginModal from '../components/auth/LoginModal'
import RegisterModal from '../components/auth/RegisterModal'
import TwoFactorModal from '../components/auth/TwoFactorModal'
import LoadingScreen from '../components/common/LoadingScreen'
import HeroDecor from '../components/landing/HeroDecor'
import Logo from '../components/common/Logo'
import { useAuth } from '../hooks/useAuth'
import { useScrollReveal } from '../hooks/useScrollReveal'
import { homePathFor } from '../utils/roleRoutes'
import { getPortalPreference } from '../utils/tokenStorage'

const STEPS = [
  { title: 'Ghi lại tài sản', text: 'Tạo kho và thêm tài khoản ngân hàng, ví crypto, mạng xã hội, giấy tờ quan trọng.' },
  { title: 'Chọn người nhận', text: 'Chỉ định người thụ hưởng kèm tỷ lệ, và một người thi hành lo thủ tục.' },
  { title: 'Điểm danh định kỳ', text: 'Bấm xác nhận "tôi vẫn ổn" theo chu kỳ bạn chọn, chỉ mất vài giây.' },
  { title: 'Bàn giao an toàn', text: 'Khi bạn im lặng quá hạn, hồ sơ được thẩm định pháp lý rồi mới trao cho người thân.' },
]

const FEATURES = [
  { icon: Lock, title: 'Mã hóa AES-256', text: 'Tài sản và giấy tờ được mã hóa trước khi lưu trữ.' },
  { icon: HeartPulse, title: 'Điểm danh sự sống', text: 'Tự chọn chu kỳ và thời gian ân hạn trước khi bàn giao bắt đầu.' },
  { icon: Scale, title: 'Thẩm định pháp lý', text: 'Người thẩm định độc lập xem xét hồ sơ trước khi duyệt.' },
  { icon: FileSignature, title: 'Chữ ký số', text: 'Mọi bước nộp, duyệt và nhận tài sản đều có chữ ký số.' },
  { icon: Users, title: 'Nhiều người thụ hưởng', text: 'Chia tài sản theo tỷ lệ phần trăm rõ ràng cho từng người.' },
  { icon: Bell, title: 'Thông báo từng bước', text: 'Các bên được báo khi hồ sơ chuyển trạng thái.' },
]

const FAQS = [
  {
    q: 'Nếu tôi quên điểm danh một lần thì sao?',
    a: 'Không sao. Sau khi quá hạn, bạn còn một khoảng thời gian ân hạn để xác nhận. Chỉ khi hết ân hạn, hồ sơ bàn giao mới được kích hoạt.',
  },
  {
    q: 'Ai được xem tài sản của tôi?',
    a: 'Chỉ bạn. Người thụ hưởng chỉ xem được phần được hưởng sau khi hồ sơ đã được thẩm định và bàn giao, và phải xác thực bằng mã OTP.',
  },
  {
    q: 'Người thi hành là ai?',
    a: 'Là người bạn tin tưởng, thay bạn nộp giấy tờ và theo dõi thủ tục bàn giao. Người này không tự ý lấy được tài sản.',
  },
  {
    q: 'Tôi có thể thay đổi người thụ hưởng không?',
    a: 'Có. Bạn sửa tỷ lệ, thêm hoặc thu hồi người thụ hưởng bất cứ lúc nào khi chưa có hồ sơ bàn giao đang xử lý.',
  },
]

export default function LandingPage() {
  const { status, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from
  // Bị chặn ở trang cần đăng nhập → mở sẵn hộp đăng nhập.
  const [modal, setModal] = useState(from ? 'login' : null) // 'login' | 'register' | 'forgot' | '2fa'
  const [challenge, setChallenge] = useState(null)
  const [challengeEmail, setChallengeEmail] = useState('')
  const [notice, setNotice] = useState('')
  const mainRef = useRef(null)
  useScrollReveal(mainRef, status)

  if (status === 'checking') return <LoadingScreen />
  if (status === 'authenticated' && (modal === null || modal === 'login')) {
    return <Navigate to={homePathFor(user.roles, { from, preferredRole: getPortalPreference() })} replace />
  }

  const goHome = (u) => {
    setModal(null)
    navigate(homePathFor(u.roles, { from, preferredRole: getPortalPreference() }), { replace: true })
  }
  const openLogin = () => {
    setNotice('')
    setModal('login')
  }

  return (
    <div className="av-landing">
      <header className="av-nav">
        <div className="av-nav-inner">
          <Logo />
          <nav className="av-nav-links" aria-label="Mục lục trang">
            <a href="#cach-hoat-dong">Cách hoạt động</a>
            <a href="#tinh-nang">Tính năng</a>
            <a href="#hoi-dap">Hỏi đáp</a>
          </nav>
          <button type="button" className="av-btn is-sm" onClick={openLogin}>Đăng nhập</button>
        </div>
      </header>

      <main ref={mainRef}>
        <section className="av-hero" aria-labelledby="hero-title">
          <HeroDecor />
          <span className="av-pill"><span className="av-pill-dot" aria-hidden="true" />Nền tảng di sản số cho người Việt</span>
          <h1 id="hero-title" className="av-hero-title">
            Tài sản số của bạn <span className="av-fade">vẫn đến tay người thân.</span>
          </h1>
          <p className="av-hero-lead">
            Lưu tài khoản, giấy tờ và tài sản số trong kho mã hóa. Hệ thống chỉ bàn giao cho người bạn chọn
            {' '}<strong>khi bạn không còn điểm danh.</strong>
          </p>
          <div className="av-hero-cta">
            <button type="button" className="av-btn is-lg" onClick={() => setModal('register')}>
              Bắt đầu miễn phí <ArrowRight size={18} aria-hidden="true" />
            </button>
            <a className="av-ghost-btn is-lg" href="#cach-hoat-dong">Xem cách hoạt động</a>
          </div>
          <ul className="av-trust">
            <li><Lock size={16} aria-hidden="true" />Mã hóa AES-256</li>
            <li><KeyRound size={16} aria-hidden="true" />Xác thực hai lớp</li>
            <li><ShieldCheck size={16} aria-hidden="true" />Thẩm định pháp lý & ký số</li>
          </ul>
        </section>

        <section className="av-section" aria-labelledby="problem-title">
          <div className="av-narrow av-reveal">
            <h2 id="problem-title" className="av-section-heading">Vấn đề</h2>
            <p className="av-section-lead">
              Di chúc giấy không nói gì về mật khẩu, ví crypto hay tài khoản mạng xã hội. Nếu có chuyện bất ngờ,
              những thứ đó có thể bị khóa vĩnh viễn và người thân không biết bắt đầu từ đâu.
            </p>
          </div>
        </section>

        <section id="cach-hoat-dong" className="av-section is-muted" aria-labelledby="how-title">
          <div className="av-container">
            <div className="av-narrow av-reveal">
              <p className="av-kicker">Cách hoạt động</p>
              <h2 id="how-title" className="av-section-heading">Bốn bước, thiết lập một lần</h2>
            </div>
            <ol className="av-steps-grid list-unstyled mb-0">
              {STEPS.map((s, i) => (
                <li className="av-card av-reveal" key={s.title} style={{ '--delay': `${i * 110}ms` }}>
                  <span className="av-step-no" aria-hidden="true">{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="tinh-nang" className="av-section" aria-labelledby="features-title">
          <div className="av-container">
            <div className="av-narrow av-reveal">
              <p className="av-kicker">Tính năng</p>
              <h2 id="features-title" className="av-section-heading">An toàn từ lúc lưu đến lúc trao</h2>
            </div>
            <ul className="av-feature-grid list-unstyled mb-0">
              {FEATURES.map(({ icon: Icon, title, text }, i) => (
                <li className="av-card av-reveal" key={title} style={{ '--delay': `${(i % 3) * 110}ms` }}>
                  <span className="av-icon-tile"><Icon size={20} aria-hidden="true" /></span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="hoi-dap" className="av-section is-muted" aria-labelledby="faq-title">
          <div className="av-narrow av-reveal">
            <p className="av-kicker">Hỏi đáp</p>
            <h2 id="faq-title" className="av-section-heading">Câu hỏi thường gặp</h2>
          </div>
          <div className="av-faq">
            {FAQS.map(({ q, a }, i) => (
              <details key={q} className="av-reveal" style={{ '--delay': `${i * 80}ms` }}>
                <summary>{q}<Plus size={20} aria-hidden="true" /></summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="av-section">
          <div className="av-cta-band av-reveal">
            <h2>Thiết lập kho di sản trong vài phút</h2>
            <p>Miễn phí để bắt đầu. Bạn có thể thay đổi mọi thứ bất cứ lúc nào.</p>
            <button type="button" className="av-btn is-lg" onClick={() => setModal('register')}>
              Tạo tài khoản <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      <footer className="av-landing-footer">
        <div className="av-container">
          <Logo />
          <span>© {new Date().getFullYear()} AeternaVault</span>
        </div>
      </footer>

      <LoginModal
        show={modal === 'login'}
        onHide={() => setModal(null)}
        notice={notice}
        onSuccess={goHome}
        onChallenge={(c, email) => {
          setChallenge(c)
          setChallengeEmail(email)
          setModal('2fa')
        }}
        onForgot={() => setModal('forgot')}
        onRegister={() => setModal('register')}
      />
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
          setNotice(`Tạo tài khoản ${u.email} thành công. Mời bạn đăng nhập.`)
          setModal('login')
        }}
      />
      <ForgotPasswordModal
        show={modal === 'forgot'}
        onHide={() => setModal(null)}
        onDone={() => {
          setNotice('Đã đổi mật khẩu. Mời bạn đăng nhập bằng mật khẩu mới.')
          setModal('login')
        }}
      />
    </div>
  )
}
