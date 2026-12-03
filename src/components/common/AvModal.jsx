import { Modal } from 'react-bootstrap'
import { useId } from 'react'
import { X } from 'lucide-react'

/** Khung modal chung theo design system (head / body / foot). */
export default function AvModal({ show, onHide, title, subtitle, size, footer, children, backdrop = 'static', className = '', closeDisabled = false, onKeyDown }) {
  const titleId = useId()
  const sizeClass = size === 'sm' ? 'is-sm' : size === 'lg' ? 'is-lg' : ''
  return (
    <Modal
      show={show}
      onHide={onHide}
      onKeyDown={onKeyDown}
      centered
      backdrop={backdrop}
      className={`av-modal ${sizeClass} ${className}`.trim()}
      aria-labelledby={titleId}
    >
      <div className="av-modal-head">
        <div>
          <h2 id={titleId} className="av-modal-title">{title}</h2>
          {subtitle && <p className="av-modal-sub">{subtitle}</p>}
        </div>
        <button type="button" className="av-icon-btn" onClick={onHide} disabled={closeDisabled} aria-label="Đóng">
          <X size={18} />
        </button>
      </div>
      <div className="av-modal-body">{children}</div>
      {footer && <div className="av-modal-foot">{footer}</div>}
    </Modal>
  )
}
