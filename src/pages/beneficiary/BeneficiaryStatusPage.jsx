import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, GitBranch, PackageCheck } from 'lucide-react'
import { getBeneficiaryHandoverStatus } from '../../callapi/beneficiaryApi'
import InheritanceProgressTimeline from '../../components/beneficiary/InheritanceProgressTimeline'
import Alert from '../../components/common/Alert'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import { translateApiError } from '../../utils/apiErrors'
import { formatDateTime } from '../../utils/formatters'

/** Trang theo dõi tiến trình mở khóa và trạng thái xử lý các hồ sơ bàn giao cho Người thụ hưởng. */
export default function BeneficiaryStatusPage() {
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const reload = () => {
    setLoading(true)
    setError('')
    getBeneficiaryHandoverStatus()
      .then((res) => setCases(res.cases || []))
      .catch((err) => setError(translateApiError(err)))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    let active = true
    getBeneficiaryHandoverStatus()
      .then((res) => {
        if (!active) return
        setCases(res.cases || [])
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(translateApiError(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="av-page">
      <PageHeader
        title="Tiến trình bàn giao"
        subtitle="Theo dõi từng chặng kích hoạt, thẩm định pháp lý, phê duyệt mở khóa và mức độ hoàn tất của các hồ sơ di sản dành cho bạn."
        actions={
          <Link to="/beneficiary/assets" className="av-ghost-btn is-sm">
            <PackageCheck size={16} aria-hidden="true" />
            <span>Tài sản được hưởng</span>
          </Link>
        }
      />

      {error && (
        <div className="mb-4">
          <Alert variant="error">{error}</Alert>
          <button type="button" className="av-ghost-btn is-sm" onClick={reload}>
            Thử lại
          </button>
        </div>
      )}

      {loading ? (
        <div className="av-panel" aria-busy="true">
          <div className="av-skeleton">
            <div className="av-skeleton-line" style={{ width: '44%' }} />
            <div className="av-skeleton-line" />
            <div className="av-skeleton-line" />
          </div>
        </div>
      ) : cases.length === 0 ? (
        <div className="av-panel av-empty">
          <span className="av-icon-tile">
            <GitBranch size={22} aria-hidden="true" />
          </span>
          <h2>Chưa có hồ sơ bàn giao nào</h2>
          <p>Các hồ sơ di sản được kích hoạt và phê duyệt bàn giao tới tài khoản của bạn sẽ hiển thị tiến trình chi tiết tại đây.</p>
        </div>
      ) : (
        <div className="d-flex flex-column gap-4">
          {cases.map((item) => (
            <section key={item.handoverCode} className="av-panel">
              <div className="d-flex align-items-start justify-content-between gap-3 flex-wrap mb-3">
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--av-text-faint)' }}>
                    MÃ HỒ SƠ: {item.handoverCode} • MỞ KHÓA LÚC {formatDateTime(item.unlockedAt)}
                  </div>
                  <h2 className="av-card-title mt-1">{item.vaultName}</h2>
                  <p className="av-card-sub mb-0">
                    Chủ sở hữu: <strong>{item.ownerName}</strong> • Người thi hành: <strong>{item.executorName}</strong> • Thẩm định: <strong>{item.verifierName}</strong>
                  </p>
                </div>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span style={{ fontSize: 13.5, color: 'var(--av-text-soft)' }}>
                    Đã xác nhận <strong>{item.confirmedGrants}/{item.totalGrants}</strong> phần tài sản
                  </span>
                  <StatusBadge status={item.handoverStatus} />
                </div>
              </div>

              <InheritanceProgressTimeline handoverStatus={item.handoverStatus} timeline={item.timeline} />

              <div className="mt-4 pt-3" style={{ borderTop: '1px solid var(--av-border)' }}>
                <div className="av-kv-label mb-2">Các phần tài sản trong hồ sơ này</div>
                <div className="av-file-list">
                  {item.grants.map((g) => (
                    <div key={g.id} className="av-file-row">
                      <div>
                        <div className="fw-semibold" style={{ fontSize: 14.5, color: 'var(--av-text)' }}>
                          {g.assetTitle} ({g.sharePercentage}%)
                        </div>
                        <div className="av-file-meta">
                          Mã biên nhận: {g.receiptCode}
                          {g.receiptConfirmedAt ? ` • Xác nhận lúc ${formatDateTime(g.receiptConfirmedAt)}` : ''}
                        </div>
                      </div>
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <StatusBadge status={g.grantStatus} />
                        <Link to={`/beneficiary/assets/${g.id}`} className="av-ghost-btn is-sm">
                          <span>Mở chi tiết</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
