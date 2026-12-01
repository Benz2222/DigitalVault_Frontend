import { Hammer } from 'lucide-react'

/** Trang giữ chỗ cho chức năng chưa làm. */
export default function PlaceholderPage({ title, description }) {
  return (
    <>
      <div className="av-page-head">
        <h1 className="av-page-title">{title}</h1>
        {description && <p className="av-page-sub">{description}</p>}
      </div>
      <div className="av-panel av-empty">
        <span className="av-icon-tile"><Hammer size={22} aria-hidden="true" /></span>
        <h2>Trang này đang được hoàn thiện</h2>
        <p>Bạn có thể quay lại sau hoặc chọn mục khác ở thanh bên trái.</p>
      </div>
    </>
  )
}
