import { getStatusMeta } from '../../utils/statusMeta'

/** Nhãn trạng thái thống nhất màu sắc và ngữ nghĩa theo chuẩn thiết kế. */
export default function StatusBadge({ status, label, tone, dot = true, className = '' }) {
  const meta = getStatusMeta(status)
  const resolvedLabel = label ?? meta.label
  const resolvedTone = tone ?? meta.tone
  return (
    <span className={`av-badge is-${resolvedTone} ${className}`.trim()}>
      {dot && <span className="av-badge-dot" aria-hidden="true" />}
      <span>{resolvedLabel}</span>
    </span>
  )
}
