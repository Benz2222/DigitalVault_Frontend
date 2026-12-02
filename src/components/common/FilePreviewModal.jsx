import { useState } from 'react'
import { Download, FileText, ZoomIn, ZoomOut } from 'lucide-react'
import { formatDateTime, formatFileSize } from '../../utils/formatters'
import AvModal from './AvModal'
import StatusBadge from './StatusBadge'

/** Hộp thoại xem trước tài liệu pháp lý (ảnh, PDF hoặc bản trích lục văn bản) kèm nút tải xuống. */
export default function FilePreviewModal({ show, onHide, file }) {
  const [zoomed, setZoomed] = useState(false)

  if (!file) return null

  const mime = String(file.mimeType || '').toLowerCase()
  const isImage = mime.startsWith('image/')
  const isPdf = mime === 'application/pdf' || String(file.fileName || '').toLowerCase().endsWith('.pdf')

  const handleClose = () => {
    setZoomed(false)
    onHide?.()
  }

  const handleDownload = () => {
    if (file.url) {
      const link = document.createElement('a')
      link.href = file.url
      link.download = file.fileName || 'tai-lieu'
      link.rel = 'noopener noreferrer'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      return
    }
    if (file.previewText) {
      const blob = new Blob([file.previewText], { type: 'text/plain;charset=utf-8' })
      const objectUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = objectUrl
      link.download = file.fileName || 'tai-lieu.txt'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(objectUrl)
    }
  }

  const canDownload = Boolean(file.url || file.previewText)

  return (
    <AvModal
      show={show}
      onHide={handleClose}
      title={file.fileName || 'Xem trước tài liệu'}
      subtitle={file.documentType || 'Tài liệu đính kèm'}
      size="lg"
      footer={(
        <>
          {isImage && file.url && (
            <button
              type="button"
              className="av-ghost-btn is-sm me-auto"
              onClick={() => setZoomed((z) => !z)}
            >
              {zoomed ? <ZoomOut size={16} aria-hidden="true" /> : <ZoomIn size={16} aria-hidden="true" />}
              <span>{zoomed ? 'Thu nhỏ' : 'Phóng to'}</span>
            </button>
          )}
          <button type="button" className="av-ghost-btn is-sm" onClick={handleClose}>
            Đóng
          </button>
          {canDownload && (
            <button type="button" className="av-btn is-sm" onClick={handleDownload}>
              <Download size={16} aria-hidden="true" />
              <span>Tải tài liệu</span>
            </button>
          )}
        </>
      )}
    >
      <div className="av-preview-meta">
        <div className="d-flex flex-wrap gap-3 align-items-center">
          <span>Dung lượng: <strong>{formatFileSize(file.fileSize)}</strong></span>
          {file.uploadedAt && <span>Tải lên: <strong>{formatDateTime(file.uploadedAt)}</strong></span>}
          {file.uploadedBy && <span>Người nộp: <strong>{file.uploadedBy}</strong></span>}
        </div>
        {file.verified !== undefined && (
          <StatusBadge
            status={file.verified ? 'Approved' : 'PendingVerification'}
            label={file.verified ? 'Chữ ký số hợp lệ' : 'Chưa kiểm tra chữ ký'}
          />
        )}
      </div>

      <div className="av-preview-stage">
        {isImage && file.url ? (
          <img
            src={file.url}
            alt={file.fileName || 'Hình ảnh tài liệu'}
            className={`av-preview-img ${zoomed ? 'is-zoomed' : ''}`.trim()}
          />
        ) : isPdf && file.url ? (
          <iframe
            src={file.url}
            title={file.fileName || 'Tài liệu PDF'}
            className="av-preview-iframe"
          />
        ) : file.previewText ? (
          <div className="av-preview-paper">{file.previewText}</div>
        ) : (
          <div className="av-empty py-5">
            <span className="av-icon-tile">
              <FileText size={22} aria-hidden="true" />
            </span>
            <h2>Không thể hiển thị trực tiếp định dạng này</h2>
            <p>Vui lòng tải tài liệu về máy để kiểm tra chi tiết.</p>
          </div>
        )}
      </div>
    </AvModal>
  )
}
