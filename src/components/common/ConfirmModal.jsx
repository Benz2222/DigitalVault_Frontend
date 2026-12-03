import Alert from './Alert'
import AvModal from './AvModal'

/** Hộp thoại xác nhận dùng chung cho các thao tác quan trọng hoặc nhạy cảm. */
export default function ConfirmModal({
  show,
  onHide,
  onConfirm,
  title,
  subtitle,
  message,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  variant = 'primary',
  loading = false,
  error = '',
  confirmDisabled = false,
  children,
}) {
  return (
    <AvModal
      show={show}
      onHide={loading ? undefined : onHide}
      title={title}
      subtitle={subtitle}
      size="sm"
      footer={(
        <>
          <button type="button" className="av-ghost-btn is-sm" onClick={onHide} disabled={loading}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`av-btn is-sm ${variant === 'danger' ? 'is-danger' : ''}`.trim()}
            onClick={onConfirm}
            disabled={loading || confirmDisabled}
          >
            {loading ? 'Đang xử lý...' : confirmLabel}
          </button>
        </>
      )}
    >
      <Alert variant="error">{error}</Alert>
      {message && <p className="mb-3" style={{ color: 'var(--av-text-soft)' }}>{message}</p>}
      {children}
    </AvModal>
  )
}
