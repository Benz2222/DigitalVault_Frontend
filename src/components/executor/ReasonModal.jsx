import { useId, useState } from 'react'
import AvModal from '../common/AvModal'
import Alert from '../common/Alert'

/**
 * Hộp thoại nhập nội dung văn bản (lý do từ chối / ghi chú gửi thẩm định).
 * onSubmit(text) trả Promise; lỗi API do trang cha truyền vào qua `error`.
 * validate(text) → câu lỗi hoặc '' (vd lý do bắt buộc).
 */
export default function ReasonModal({
  show, onHide, onSubmit, title, subtitle, label, placeholder, confirmLabel, maxLength, validate, error, loading, variant = 'primary',
  children,
}) {
  const id = useId()
  const [text, setText] = useState('')
  const [fieldError, setFieldError] = useState('')

  const close = () => {
    if (loading) return
    setText('')
    setFieldError('')
    onHide?.()
  }

  const submit = (e) => {
    e.preventDefault()
    const msg = validate ? validate(text) : ''
    setFieldError(msg)
    if (msg) return
    onSubmit(text.trim())
  }

  return (
    <AvModal show={show} onHide={close} title={title} subtitle={subtitle}>
      <form onSubmit={submit} noValidate aria-label={title}>
        <Alert>{error}</Alert>
        {children}
        <div className="av-field">
          <label className="av-label" htmlFor={id}>{label}</label>
          <textarea
            id={id}
            className={`av-input ex-textarea ${fieldError ? 'is-invalid' : ''}`.trim()}
            placeholder={placeholder}
            maxLength={maxLength}
            value={text}
            aria-invalid={fieldError ? 'true' : undefined}
            aria-describedby={fieldError ? `${id}-err` : undefined}
            onChange={(e) => {
              setText(e.target.value)
              setFieldError('')
            }}
          />
          {maxLength && <div className="ex-counter">{text.length}/{maxLength}</div>}
          {fieldError && <div id={`${id}-err`} className="av-error">{fieldError}</div>}
        </div>
        <div className="av-actions">
          <button type="button" className="av-ghost-btn is-sm" onClick={close} disabled={loading}>Hủy</button>
          <button type="submit" className={`av-btn is-sm ${variant === 'danger' ? 'is-danger' : ''}`.trim()} disabled={loading}>
            {loading ? 'Đang xử lý...' : confirmLabel}
          </button>
        </div>
      </form>
    </AvModal>
  )
}
