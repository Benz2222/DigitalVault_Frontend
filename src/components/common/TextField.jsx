import { useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

/**
 * Ô nhập có nhãn, icon trái, nút hiện/ẩn mật khẩu, lỗi gắn aria.
 * `mark`: 'required' → dấu * đỏ; 'optional' → chữ "(không bắt buộc)".
 */
export default function TextField({
  label, mark, error, hint, icon: Icon, type = 'text', className = '', inputClassName = '', children, ...inputProps
}) {
  const id = useId()
  const [reveal, setReveal] = useState(false)
  const isPassword = type === 'password'
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined
  const classes = ['av-input', Icon && 'has-icon', isPassword && 'has-action', error && 'is-invalid', inputClassName]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={`av-field ${className}`}>
      {label && (
        <label className="av-label" htmlFor={id}>
          {label}
          {mark === 'required' && <span className="av-required" aria-hidden="true">*</span>}
          {mark === 'optional' && <span className="av-optional"> (không bắt buộc)</span>}
        </label>
      )}
      <div className="av-input-wrap">
        {Icon && <Icon size={20} className="av-input-icon" aria-hidden="true" />}
        <input
          id={id}
          type={isPassword && reveal ? 'text' : type}
          className={classes}
          aria-invalid={error ? 'true' : undefined}
          aria-required={mark === 'required' ? 'true' : undefined}
          aria-describedby={describedBy}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            className="av-input-action"
            onClick={() => setReveal((v) => !v)}
            aria-label={reveal ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          >
            {reveal ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>
      {error ? (
        <div id={`${id}-err`} className="av-error">{error}</div>
      ) : (
        hint && <div id={`${id}-hint`} className="av-hint">{hint}</div>
      )}
      {children}
    </div>
  )
}
