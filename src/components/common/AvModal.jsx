import { Modal } from 'react-bootstrap'
import { X } from 'lucide-react'

/** Khung modal chung theo design system (head / body / foot). */
export default function AvModal({ show, onHide, title, subtitle, size, footer, children, backdrop = 'static' }) {
  const sizeClass = size === 'sm' ? 'is-sm' : size === 'lg' ? 'is-lg' : ''
  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      backdrop={backdrop}
      className={`av-modal ${sizeClass}`.trim()}
      aria-labelledby="av-modal-title"
    >
      <div className="av-modal-head">
        <div>
          <h2 id="av-modal-title" className="av-modal-title">{title}</h2>
          {subtitle && <p className="av-modal-sub">{subtitle}</p>}
        </div>
        <button type="button" className="av-icon-btn" onClick={onHide} aria-label="Đóng">
          <X size={18} />
        </button>
      </div>
      <div className="av-modal-body">{children}</div>
      {footer && <div className="av-modal-foot">{footer}</div>}
    </Modal>
  )
}
