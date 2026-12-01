import Alert from '../common/Alert'
import AvModal from '../common/AvModal'
import MockNotice from '../common/MockNotice'
import LoginForm from './LoginForm'

/** Hộp thoại đăng nhập (mở từ menu trên cùng hoặc nút trên trang chủ). */
export default function LoginModal({ show, onHide, notice, ...formHandlers }) {
  return (
    <AvModal show={show} onHide={onHide} size="sm" title="Đăng nhập" subtitle="Chào mừng bạn quay lại." backdrop>
      <MockNotice>
        Đang chạy dữ liệu thử. Email: owner@example.com (có mã 2FA), executor@, verifier@, beneficiary@,
        admin@, multi@example.com · Mật khẩu: <b>Owner@123456</b> · Mã xác thực: <b>123456</b>
      </MockNotice>
      <Alert variant="success">{notice}</Alert>
      <LoginForm {...formHandlers} />
    </AvModal>
  )
}
