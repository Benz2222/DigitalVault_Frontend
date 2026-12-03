const pad2 = (n) => String(n).padStart(2, '0')

function toValidDate(value) {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

/** Định dạng ngày dd/MM/yyyy. */
export function formatDate(value) {
  const d = toValidDate(value)
  if (!d) return '—'
  return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`
}

/** Định dạng ngày giờ dd/MM/yyyy HH:mm. */
export function formatDateTime(value) {
  const d = toValidDate(value)
  if (!d) return '—'
  return `${formatDate(d)} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

/** Định dạng thời gian tương đối bằng tiếng Việt. */
export function formatRelativeTime(value, now = Date.now()) {
  const d = toValidDate(value)
  if (!d) return '—'
  const diffMs = Math.max(0, now - d.getTime())
  const mins = Math.floor(diffMs / 60000)
  if (mins < 1) return 'Vừa xong'
  if (mins < 60) return `${mins} phút trước`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} giờ trước`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} ngày trước`
  return formatDate(d)
}

/** Định dạng dung lượng tệp sang B, KB hoặc MB. */
export function formatFileSize(bytes) {
  const num = Number(bytes)
  if (!Number.isFinite(num) || num < 0) return '—'
  if (num < 1024) return `${Math.round(num)} B`
  if (num < 1024 * 1024) return `${Math.round(num / 1024)} KB`
  return `${(num / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
}
