import { Check, Circle } from 'lucide-react'
import { passwordChecks } from '../../utils/validators'

/** Danh sách yêu cầu mật khẩu, tích xanh từng điều kiện khi người dùng gõ. */
export default function PasswordRules({ value }) {
  return (
    <ul className="av-rules" aria-label="Yêu cầu mật khẩu">
      {passwordChecks(value).map(({ label, ok }) => (
        <li key={label} className={ok ? 'is-ok' : ''}>
          {ok ? <Check size={16} aria-hidden="true" /> : <Circle size={14} aria-hidden="true" />}
          <span>{label}</span>
          <span className="visually-hidden">{ok ? ' (đạt)' : ' (chưa đạt)'}</span>
        </li>
      ))}
    </ul>
  )
}
