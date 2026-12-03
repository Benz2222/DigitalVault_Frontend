// Percentages are integer hundredths in the UI; the server remains authoritative.
export function parsePercentage(value) {
  const text = String(value ?? '').trim().replace(',', '.')
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(text)) return null
  const [whole, fraction = ''] = text.split('.')
  const points = Number(whole) * 100 + Number(fraction.padEnd(2, '0'))
  return points > 0 && points <= 10000 ? points : null
}
export const canEditVault = (status) => ['Draft', 'Active'].includes(status)
export const canEditAsset = (vaultStatus, assetStatus) => canEditVault(vaultStatus) && assetStatus === 'Active'
export function validateLifeSettings(intervalDays, graceDays) {
  if (!Number.isInteger(intervalDays) || intervalDays < 30 || intervalDays > 365) return 'Chu kỳ kiểm tra phải từ 30 đến 365 ngày.'
  if (!Number.isInteger(graceDays) || graceDays < 7 || graceDays > 90) return 'Thời gian chờ phải từ 7 đến 90 ngày.'
  return ''
}
export const percentLabel = (points) => `${(points / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%`
export const dateLabel = (value) => value && Number.isFinite(Date.parse(value))
  ? new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' }).format(new Date(value)) : 'Chưa có dữ liệu'
export function validateDocument(file) {
  if (!file) return 'Vui lòng chọn tài liệu.'
  if (!/\.(pdf|png|jpe?g|txt)$/i.test(file.name)) return 'Không hỗ trợ định dạng này. Chọn PDF, PNG, JPEG hoặc TXT.'
  if (file.size <= 0) return 'File đang trống.'
  // 10 MiB confirmed in pinned DocumentRules; deployment mutation limits are not live-verified.
  if (file.size > 10 * 1024 * 1024) return 'Tài liệu không được vượt 10 MB.'
  return ''
}
export const CATEGORY_LABELS = { BankAccount: 'Tài khoản ngân hàng', Cryptocurrency: 'Ví tài sản số', EmailAccount: 'Tài khoản email', SocialMedia: 'Tài khoản mạng xã hội', CloudStorage: 'Lưu trữ đám mây', Credential: 'Thông tin truy cập', Document: 'Tài liệu số', Other: 'Tài sản khác' }
