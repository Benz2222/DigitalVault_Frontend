import { useState } from 'react'
import { CheckCircle2, FileCheck2 } from 'lucide-react'
import { confirmBeneficiaryReceipt } from '../../callapi/beneficiaryApi'
import { emitNotificationsUpdated } from '../../callapi/notificationApi'
import { translateApiError } from '../../utils/apiErrors'
import { formatDateTime } from '../../utils/formatters'
import Alert from '../common/Alert'
import AvModal from '../common/AvModal'
import StatusBadge from '../common/StatusBadge'

/** Hộp thoại xem chi tiết biên nhận và xác nhận đã nhận bàn giao tài sản số. */
export default function ReceiptDetailModal({ show, onHide, receipt, onConfirmed }) {
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!receipt) return null

  const isConfirmed = receipt.grantStatus === 'Confirmed'

  const handleClose = () => {
    setNote('')
    setError('')
    onHide?.()
  }

  const handleConfirm = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const res = await confirmBeneficiaryReceipt(receipt.grantId, { note })
      emitNotificationsUpdated()
      onConfirmed?.(res)
      handleClose()
    } catch (err) {
      setError(translateApiError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AvModal
      show={show}
      onHide={handleClose}
      size="lg"
      title={`Biên nhận bàn giao ${receipt.receiptCode}`}
      subtitle={`${receipt.assetTitle} • Hồ sơ ${receipt.handoverCode}`}
      footer={
        isConfirmed ? (
          <button type="button" className="av-btn is-sm" onClick={handleClose}>
            Đóng
          </button>
        ) : (
          <>
            <button type="button" className="av-ghost-btn is-sm" onClick={handleClose} disabled={submitting}>
              Để sau
            </button>
            <button type="submit" form="av-receipt-confirm-form" className="av-btn is-sm" disabled={submitting}>
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>{submitting ? 'Đang ghi nhận...' : 'Xác nhận đã nhận bàn giao'}</span>
            </button>
          </>
        )
      }
    >
      {error && <Alert variant="error">{error}</Alert>}

      <div className="av-receipt-sheet mb-3">
        <div className="d-flex align-items-center justify-content-between gap-3 flex-wrap">
          <div className="d-flex align-items-center gap-2">
            <FileCheck2 size={20} style={{ color: 'var(--av-text)' }} aria-hidden="true" />
            <span className="fw-bold" style={{ fontSize: 16, color: 'var(--av-text)' }}>
              Thông tin chứng từ bàn giao
            </span>
          </div>
          <StatusBadge status={receipt.grantStatus} />
        </div>

        <div className="av-kv-list">
          <div>
            <div className="av-kv-label">Mã biên nhận</div>
            <div className="av-kv-val">{receipt.receiptCode}</div>
          </div>
          <div>
            <div className="av-kv-label">Hồ sơ bàn giao</div>
            <div className="av-kv-val">{receipt.handoverCode}</div>
          </div>
          <div>
            <div className="av-kv-label">Kho di sản</div>
            <div className="av-kv-val">{receipt.vaultName}</div>
          </div>
          <div>
            <div className="av-kv-label">Chủ sở hữu &amp; Tỷ lệ hưởng</div>
            <div className="av-kv-val">
              {receipt.ownerName} ({receipt.sharePercentage}%)
            </div>
          </div>
          <div>
            <div className="av-kv-label">Thời điểm mở khóa</div>
            <div className="av-kv-val">{formatDateTime(receipt.unlockedAt)}</div>
          </div>
          <div>
            <div className="av-kv-label">Thời điểm xác nhận nhận</div>
            <div className="av-kv-val">
              {receipt.receiptConfirmedAt ? formatDateTime(receipt.receiptConfirmedAt) : 'Chờ người thụ hưởng xác nhận'}
            </div>
          </div>
        </div>

        {isConfirmed && receipt.receiptProofHash && (
          <div>
            <div className="av-kv-label mb-1">Mã băm bằng chứng kiểm toán (Audit Proof)</div>
            <div className="av-receipt-hash">{receipt.receiptProofHash}</div>
          </div>
        )}

        {isConfirmed && receipt.receiptNote && (
          <div>
            <div className="av-kv-label mb-1">Ghi chú đã lưu</div>
            <div className="av-instruction-box">{receipt.receiptNote}</div>
          </div>
        )}
      </div>

      {!isConfirmed && (
        <form id="av-receipt-confirm-form" onSubmit={handleConfirm}>
          <label htmlFor="av-receipt-note" className="av-label d-block mb-2">
            Ghi chú tiếp nhận (tùy chọn)
          </label>
          <textarea
            id="av-receipt-note"
            className="av-textarea"
            placeholder="Ví dụ: Đã kiểm tra đầy đủ tài liệu hướng dẫn và tiếp nhận quyền truy cập an toàn..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
          />
          <div className="mt-2" style={{ fontSize: 13, color: 'var(--av-text-soft)' }}>
            Lưu ý: Sau khi xác nhận tất cả tài sản trong cùng hồ sơ, hồ sơ bàn giao sẽ tự động chuyển sang trạng thái Hoàn tất.
          </div>
        </form>
      )}
    </AvModal>
  )
}
