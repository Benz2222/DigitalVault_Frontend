import { Link, Navigate, useLocation } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import LoadingScreen from '../common/LoadingScreen'

/** Chặn theo đăng nhập + vai trò. Chỉ để thân thiện — BE mới là nơi cưỡng chế quyền. */
export default function ProtectedRoute({ role, children }) {
  const { status, user, endReason, logout } = useAuth()
  const location = useLocation()

  if (status === 'checking') return <LoadingScreen />
  if (status !== 'authenticated') {
    // Người dùng tự đăng xuất → về trang chủ sạch. Chưa đăng nhập/hết phiên → trang đăng nhập, nhớ trang để quay lại.
    if (endReason === 'logout') return <Navigate to="/" replace />
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  if (role && !user?.roles?.includes(role)) {
    return (
      <div className="av-center-screen px-3">
        <div className="av-panel text-center" style={{ maxWidth: 440 }}>
          <span className="av-icon-tile mb-3" style={{ background: 'var(--av-red-bg)', color: 'var(--av-red)' }}>
            <ShieldAlert size={22} />
          </span>
          <h1 className="fs-4 fw-bold">Bạn không có quyền truy cập khu vực này</h1>
          <p className="av-muted">Tài khoản đang đăng nhập không dùng được trang này. Hãy quay về trang chủ hoặc đăng nhập bằng tài khoản khác.</p>
          <div className="d-flex gap-2 justify-content-center flex-wrap">
            <Link className="av-ghost-btn text-decoration-none" to="/">Về trang chủ</Link>
            <button type="button" className="av-btn" onClick={logout}>Đăng xuất</button>
          </div>
        </div>
      </div>
    )
  }
  return children
}
