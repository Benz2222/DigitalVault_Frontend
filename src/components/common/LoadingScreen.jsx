import { Spinner } from 'react-bootstrap'

export default function LoadingScreen({ label = 'Đang kiểm tra phiên đăng nhập…' }) {
  return (
    <div className="av-center-screen" role="status" aria-live="polite">
      <div className="text-center av-muted fs-14">
        <Spinner animation="border" style={{ color: 'var(--av-primary)' }} className="mb-2" />
        <div>{label}</div>
      </div>
    </div>
  )
}
