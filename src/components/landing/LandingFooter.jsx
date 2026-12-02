import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'

/** Chân trang nhiều cột của trang chủ. */
export default function LandingFooter() {
  const columns = [
    {
      title: 'Sản phẩm',
      items: [
        { label: 'Cách hoạt động', href: '#cach-hoat-dong' },
        { label: 'Vai trò', href: '#vai-tro' },
        { label: 'Vòng đời hồ sơ', href: '#vong-doi' },
        { label: 'Nhật ký', href: '#tinh-nang' },
      ],
    },
    {
      title: 'Tài khoản',
      items: [
        { label: 'Đăng nhập', to: '/login' },
        { label: 'Đăng ký', to: '/register' },
        { label: 'Quên mật khẩu', to: '/login', state: { forgot: true } },
      ],
    },
    {
      title: 'Hỗ trợ',
      items: [
        { label: 'Câu hỏi thường gặp', href: '#hoi-dap' },
        // Chưa có nội dung → hiện nhãn "Sắp có", không dẫn tới trang trống.
        { label: 'Điều khoản sử dụng', soon: true },
        { label: 'Chính sách bảo mật', soon: true },
        { label: 'Liên hệ nhóm', soon: true },
      ],
    },
  ]

  return (
    <footer className="av-footer">
      <div className="av-container">
        <div className="av-footer-grid">
          <div>
            <span className="av-footer-brand">
              <ShieldCheck size={22} aria-hidden="true" />
              AeternaVault
            </span>
            <p className="av-footer-desc">
              Nền tảng lưu trữ và bàn giao di sản số có xác minh pháp lý. Dự án học tập môn SWP391.
            </p>
          </div>
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2 className="av-footer-title">{col.title}</h2>
              <ul className="av-footer-links">
                {col.items.map((item) => (
                  <li key={item.label}>
                    {item.href && <a href={item.href}>{item.label}</a>}
                    {item.to && <Link to={item.to} state={item.state}>{item.label}</Link>}
                    {item.soon && (
                      <span className="is-soon">{item.label}<span className="av-footer-soon">Sắp có</span></span>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="av-footer-note">
          AeternaVault hỗ trợ quy trình và bằng chứng bàn giao, không thay thế luật sư hay di chúc hợp lệ.
          Giá trị pháp lý phụ thuộc quy định của từng nơi.
        </p>
        <div className="av-footer-bottom">© {new Date().getFullYear()} AeternaVault</div>
      </div>
    </footer>
  )
}
