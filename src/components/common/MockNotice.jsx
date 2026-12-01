import { USE_MOCK } from '../../utils/env'
import Alert from './Alert'

/** Nhãn báo đang chạy dữ liệu mô phỏng (chỉ hiện khi bật mock). */
export default function MockNotice({ children }) {
  if (!USE_MOCK) return null
  return <Alert variant="mock">{children ?? 'Dữ liệu mô phỏng — chưa nối Back-end thật.'}</Alert>
}
