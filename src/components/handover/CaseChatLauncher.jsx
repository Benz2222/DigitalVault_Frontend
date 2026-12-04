import { useCallback, useId, useRef, useState } from 'react'
import { MessageCircle, X } from 'lucide-react'
import CaseConversation from './CaseConversation'

/**
 * Nút chat nổi ở góc dưới bên phải (trang chi tiết hồ sơ) + khung trao đổi bật lên khi bấm.
 * Khung luôn được gắn (ẩn bằng `hidden`) để vẫn tự tải lại và hiện số tin chưa đọc trên nút;
 * chỉ khi mở mới đánh dấu đã đọc. Đóng bằng ✕, Esc hoặc bấm lại nút.
 * Props giống CaseConversation (caseId, status, downloadAttachment, title).
 * `title` mặc định cho Người thi hành; cổng Legal truyền "Trao đổi với người thi hành".
 */
export default function CaseChatLauncher({ title = 'Trao đổi với người thẩm định', ...props }) {
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(0)
  const buttonRef = useRef(null)
  const panelId = useId()
  const titleId = useId()

  const close = useCallback(() => {
    setOpen(false)
    buttonRef.current?.focus()
  }, [])

  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      close()
    }
  }

  const lower = title.charAt(0).toLowerCase() + title.slice(1)
  const label = open
    ? `Đóng ${lower}`
    : `Mở ${lower}${unread > 0 ? ` (${unread} tin chưa đọc)` : ''}`

  return (
    <>
      {/* Chừa chỗ cuối trang để nút nổi không che nội dung cuối cùng. */}
      <div className="hc-fab-spacer" aria-hidden="true" />
      <div
        id={panelId}
        className="hc-float-panel"
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        hidden={!open}
        onKeyDown={onKeyDown}
      >
        <CaseConversation {...props} title={title} active={open} onUnreadChange={setUnread} onClose={close} titleId={titleId} />
      </div>
      <button
        ref={buttonRef}
        type="button"
        className={`hc-fab ${open ? 'is-open' : ''}`.trim()}
        aria-label={label}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => (open ? close() : setOpen(true))}
      >
        {open ? <X size={22} aria-hidden="true" /> : <MessageCircle size={22} aria-hidden="true" />}
        {!open && unread > 0 && <span className="hc-fab-badge" aria-hidden="true">{unread > 9 ? '9+' : unread}</span>}
      </button>
    </>
  )
}
