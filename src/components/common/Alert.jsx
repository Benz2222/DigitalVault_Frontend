import { AlertCircle, CheckCircle2, Info } from 'lucide-react'

const VARIANTS = {
  error: { className: 'av-alert', role: 'alert', Icon: AlertCircle },
  success: { className: 'av-notice', role: 'status', Icon: CheckCircle2 },
  mock: { className: 'av-mock-notice', role: 'note', Icon: Info },
}

/** Hộp thông báo có icon: error (đỏ), success (xanh), mock (vàng). */
export default function Alert({ variant = 'error', children }) {
  if (!children) return null
  const { className, role, Icon } = VARIANTS[variant]
  return (
    <div className={className} role={role}>
      <Icon size={18} aria-hidden="true" />
      <div>{children}</div>
    </div>
  )
}
