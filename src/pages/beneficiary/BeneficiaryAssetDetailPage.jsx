import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Eye, FileText, Lock, ShieldAlert } from 'lucide-react'
import {
  downloadBeneficiaryDocument,
  getBeneficiaryAssetDetail,
  getStepUpStatus,
} from '../../callapi/beneficiaryApi'
import AssetSecretViewer from '../../components/beneficiary/AssetSecretViewer'
import InheritanceProgressTimeline from '../../components/beneficiary/InheritanceProgressTimeline'
import ReceiptDetailModal from '../../components/beneficiary/ReceiptDetailModal'
import StepUpOtpModal from '../../components/beneficiary/StepUpOtpModal'
import StepUpStatusBanner from '../../components/beneficiary/StepUpStatusBanner'
import Alert from '../../components/common/Alert'
import FilePreviewModal from '../../components/common/FilePreviewModal'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import { translateApiError } from '../../utils/apiErrors'
import { formatDateTime, formatFileSize } from '../../utils/formatters'

/** Trang chi tiết tài sản bàn giao: yêu cầu phiên OTP hợp lệ (BR-25) và bảo vệ quyền sở hữu (BR-24). */
export default function BeneficiaryAssetDetailPage() {
  const { grantId } = useParams()
  const [grant, setGrant] = useState(null)
  const [stepUp, setStepUp] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorCode, setErrorCode] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [otpModalOpen, setOtpModalOpen] = useState(false)
  const [previewFile, setPreviewFile] = useState(null)
  const [docLoadingId, setDocLoadingId] = useState('')
  const [docError, setDocError] = useState('')
  const [receiptModalOpen, setReceiptModalOpen] = useState(false)
  const [confirmBanner, setConfirmBanner] = useState('')

  const loadDetail = useCallback(async () => {
    setLoading(true)
    setErrorCode('')
    setErrorMessage('')
    try {
      const res = await getBeneficiaryAssetDetail(grantId)
      setGrant(res.grant)
      setStepUp(res.stepUp)
    } catch (err) {
      setGrant(null)
      setErrorCode(err?.code || '')
      setErrorMessage(translateApiError(err))
      if (err?.code === 'STEP_UP_REQUIRED') {
        try {
          const st = await getStepUpStatus()
          setStepUp(st)
        } catch {
          /* bỏ qua lỗi phụ */
        }
      }
    } finally {
      setLoading(false)
    }
  }, [grantId])

  useEffect(() => {
    let active = true
    getBeneficiaryAssetDetail(grantId)
      .then((res) => {
        if (!active) return
        setGrant(res.grant)
        setStepUp(res.stepUp)
        setErrorCode('')
        setErrorMessage('')
      })
      .catch(async (err) => {
        if (!active) return
        setGrant(null)
        setErrorCode(err?.code || '')
        setErrorMessage(translateApiError(err))
        if (err?.code === 'STEP_UP_REQUIRED') {
          try {
            const st = await getStepUpStatus()
            if (active) setStepUp(st)
          } catch {
            /* bỏ qua lỗi phụ */
          }
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [grantId])

  const handleOpenDocument = async (doc) => {
    setDocError('')
    setDocLoadingId(doc.id)
    try {
      const res = await downloadBeneficiaryDocument(grant.id, doc.id)
      setPreviewFile({
        fileName: res.name,
        documentType: 'Tài liệu bàn giao bảo mật',
        mimeType: res.mimeType,
        fileSize: res.size,
        uploadedAt: doc.uploadedAt,
        url: res.downloadUrl,
        previewText: res.previewText,
      })
    } catch (err) {
      setDocError(translateApiError(err))
      if (err?.code === 'STEP_UP_REQUIRED') {
        loadDetail()
      }
    } finally {
      setDocLoadingId('')
    }
  }

  const handleReceiptConfirmed = (res) => {
    setConfirmBanner(
      res.caseCompleted
        ? `Đã xác nhận biên nhận ${res.receipt.receiptCode}. Toàn bộ hồ sơ ${res.receipt.handoverCode} đã hoàn tất bàn giao.`
        : `Đã xác nhận biên nhận ${res.receipt.receiptCode} thành công.`,
    )
    loadDetail()
  }

  if (loading) {
    return (
      <div className="av-page">
        <PageHeader title="Chi tiết tài sản bàn giao" backTo="/beneficiary/assets" backLabel="Danh sách tài sản" />
        <div className="av-panel" aria-busy="true">
          <div className="av-skeleton">
            <div className="av-skeleton-line" style={{ width: '48%' }} />
            <div className="av-skeleton-line" />
            <div className="av-skeleton-line" />
          </div>
        </div>
      </div>
    )
  }

  if (errorCode === 'STEP_UP_REQUIRED') {
    return (
      <div className="av-page">
        <PageHeader
          title="Xác thực danh tính để mở khóa chi tiết"
          subtitle="Thông tin giải mã và tài liệu đính kèm được bảo vệ bởi bước xác thực OTP bổ sung."
          backTo="/beneficiary/assets"
          backLabel="Danh sách tài sản"
        />
        <div className="av-gate-card">
          <span className="av-icon-tile mx-auto mb-3">
            <Lock size={24} aria-hidden="true" />
          </span>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--av-ink)' }}>
            Cần xác thực OTP trước khi xem tài sản
          </h2>
          <p className="mt-2 mb-4" style={{ fontSize: 15, color: 'var(--av-text-soft)', lineHeight: 1.65 }}>
            {errorMessage ||
              'Phiên xác thực bổ sung chưa được kích hoạt hoặc đã hết hạn 15 phút. Vui lòng hoàn tất xác thực OTP để xem khóa khôi phục và tải tài liệu bàn giao.'}
          </p>
          <div className="d-flex justify-content-center gap-2 flex-wrap">
            <Link to="/beneficiary/assets" className="av-ghost-btn is-sm">
              Quay lại danh sách
            </Link>
            <button type="button" className="av-btn is-sm" onClick={() => setOtpModalOpen(true)}>
              <Lock size={16} aria-hidden="true" />
              <span>Xác thực OTP để mở khóa</span>
            </button>
          </div>
        </div>

        <StepUpOtpModal
          show={otpModalOpen}
          onHide={() => setOtpModalOpen(false)}
          channelHint={stepUp?.channelHint}
          onVerified={() => loadDetail()}
        />
      </div>
    )
  }

  if (errorCode === 'GRANT_NOT_ACCESSIBLE' || (!grant && errorMessage)) {
    return (
      <div className="av-page">
        <PageHeader title="Không thể truy cập tài sản" backTo="/beneficiary/assets" backLabel="Danh sách tài sản" />
        <div className="av-panel av-empty">
          <span className="av-icon-tile">
            <ShieldAlert size={22} aria-hidden="true" />
          </span>
          <h2>Không tìm thấy tài sản bàn giao</h2>
          <p>{errorMessage || 'Tài sản này không tồn tại, chưa được mở khóa bàn giao hoặc không thuộc quyền tiếp nhận của bạn.'}</p>
          <div className="d-flex gap-2 justify-content-center mt-3">
            <Link to="/beneficiary/assets" className="av-btn is-sm">
              Về danh sách tài sản
            </Link>
            {errorCode !== 'GRANT_NOT_ACCESSIBLE' && (
              <button type="button" className="av-ghost-btn is-sm" onClick={loadDetail}>
                Thử lại
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  const receiptModel = {
    grantId: grant.id,
    receiptCode: grant.receiptCode,
    handoverCode: grant.handoverCode,
    handoverStatus: grant.handoverStatus,
    vaultName: grant.vaultName,
    ownerName: grant.ownerName,
    assetTitle: grant.assetTitle,
    assetType: grant.assetType,
    sharePercentage: grant.sharePercentage,
    grantStatus: grant.grantStatus,
    unlockedAt: grant.unlockedAt,
    receiptConfirmedAt: grant.receiptConfirmedAt,
    receiptNote: grant.receiptNote,
    receiptProofHash: grant.receiptProofHash,
  }

  return (
    <div className="av-page">
      <PageHeader
        title={grant.assetTitle}
        subtitle={`Thuộc ${grant.vaultName} • Hồ sơ bàn giao ${grant.handoverCode}`}
        backTo="/beneficiary/assets"
        backLabel="Danh sách tài sản"
        badge={<StatusBadge status={grant.grantStatus} />}
        actions={
          <button
            type="button"
            className={grant.grantStatus === 'PendingReceipt' ? 'av-btn is-sm' : 'av-ghost-btn is-sm'}
            onClick={() => setReceiptModalOpen(true)}
          >
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>
              {grant.grantStatus === 'PendingReceipt' ? 'Xác nhận đã nhận bàn giao' : 'Xem biên nhận'}
            </span>
          </button>
        }
      />

      {confirmBanner && <Alert variant="success">{confirmBanner}</Alert>}

      <StepUpStatusBanner stepUp={stepUp} onOpenStepUp={() => setOtpModalOpen(true)} />

      <div className="av-detail-grid">
        <div className="av-detail-stack">
          <section className="av-panel">
            <h2 className="av-section-title">Hướng dẫn tiếp nhận từ chủ sở hữu</h2>
            <p className="av-section-sub">Thực hiện lần lượt các bước bên dưới để tiếp nhận an toàn tài sản số được bàn giao.</p>
            <div className="av-instruction-box">
              {grant.instructions || 'Chủ sở hữu chưa để lại hướng dẫn dạng văn bản cho phần tài sản này.'}
            </div>
          </section>

          <section className="av-panel">
            <h2 className="av-section-title">Thông tin giải mã &amp; khóa khôi phục</h2>
            <p className="av-section-sub">Dữ liệu được che mặc định để tránh lộ thông tin xung quanh. Chỉ hiển thị khi cần thao tác.</p>
            <AssetSecretViewer secrets={grant.secrets} />
          </section>

          <section className="av-panel">
            <h2 className="av-section-title">Tài liệu bàn giao đính kèm</h2>
            <p className="av-section-sub">Xem trước trực tiếp hoặc tải về lưu trữ cá nhân các chứng từ liên quan.</p>
            {docError && <Alert variant="error">{docError}</Alert>}
            {!grant.documents?.length ? (
              <div className="av-empty py-4">
                <p className="mb-0" style={{ fontSize: 14, color: 'var(--av-muted)' }}>
                  Không có tệp tài liệu đính kèm trong phần phân bổ này.
                </p>
              </div>
            ) : (
              <div className="av-file-list">
                {grant.documents.map((doc) => (
                  <div key={doc.id} className="av-file-row">
                    <div className="av-file-info">
                      <span className="av-file-icon" aria-hidden="true">
                        <FileText size={18} />
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div className="av-file-name">{doc.name}</div>
                        <div className="av-file-meta">
                          {formatFileSize(doc.size)} • Tải lên {formatDateTime(doc.uploadedAt)}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="av-ghost-btn is-sm"
                      disabled={docLoadingId === doc.id}
                      onClick={() => handleOpenDocument(doc)}
                    >
                      <Eye size={15} aria-hidden="true" />
                      <span>{docLoadingId === doc.id ? 'Đang mở...' : 'Xem & tải tài liệu'}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="av-detail-stack">
          <section className="av-panel">
            <h2 className="av-section-title">Thông tin hồ sơ bàn giao</h2>
            <div className="av-kv-list mt-3">
              <div>
                <div className="av-kv-label">Kho di sản</div>
                <div className="av-kv-val">{grant.vaultName}</div>
              </div>
              <div>
                <div className="av-kv-label">Chủ sở hữu</div>
                <div className="av-kv-val">{grant.ownerName}</div>
              </div>
              <div>
                <div className="av-kv-label">Tỷ lệ thụ hưởng</div>
                <div className="av-kv-val">{grant.sharePercentage}%</div>
              </div>
              <div>
                <div className="av-kv-label">Mã biên nhận</div>
                <div className="av-kv-val">{grant.receiptCode}</div>
              </div>
              <div>
                <div className="av-kv-label">Người thi hành</div>
                <div className="av-kv-val">{grant.executorName}</div>
              </div>
              <div>
                <div className="av-kv-label">Người thẩm định</div>
                <div className="av-kv-val">{grant.verifierName}</div>
              </div>
              <div>
                <div className="av-kv-label">Mở khóa lúc</div>
                <div className="av-kv-val">{formatDateTime(grant.unlockedAt)}</div>
              </div>
              <div>
                <div className="av-kv-label">Trạng thái hồ sơ</div>
                <div className="mt-1">
                  <StatusBadge status={grant.handoverStatus} />
                </div>
              </div>
            </div>
          </section>

          <section className="av-panel">
            <h2 className="av-section-title">Tiến trình bàn giao</h2>
            <p className="av-section-sub mb-0">Lịch sử mở khóa từ lúc kích hoạt đến khi xác nhận biên nhận.</p>
            <InheritanceProgressTimeline handoverStatus={grant.handoverStatus} timeline={grant.timeline} />
          </section>
        </aside>
      </div>

      <StepUpOtpModal
        show={otpModalOpen}
        onHide={() => setOtpModalOpen(false)}
        channelHint={stepUp?.channelHint}
        onVerified={(status) => {
          setStepUp(status)
          loadDetail()
        }}
      />

      <FilePreviewModal
        show={!!previewFile}
        onHide={() => setPreviewFile(null)}
        file={previewFile}
      />

      <ReceiptDetailModal
        show={receiptModalOpen}
        onHide={() => setReceiptModalOpen(false)}
        receipt={receiptModel}
        onConfirmed={handleReceiptConfirmed}
      />
    </div>
  )
}
