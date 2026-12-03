import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, FileText, KeyRound, Lock, PackageCheck, Search, ShieldCheck } from 'lucide-react'
import { STEP_UP_UPDATED_EVENT, getBeneficiaryAssets } from '../../callapi/beneficiaryApi'
import StepUpOtpModal from '../../components/beneficiary/StepUpOtpModal'
import StepUpStatusBanner from '../../components/beneficiary/StepUpStatusBanner'
import Alert from '../../components/common/Alert'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import { translateApiError } from '../../utils/apiErrors'
import { formatDateTime } from '../../utils/formatters'

/** Trang danh sách tài sản số được phân bổ và đã mở khóa bàn giao cho Người thụ hưởng. */
export default function BeneficiaryAssetsPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState([])
  const [stats, setStats] = useState({ total: 0, pendingReceipt: 0, confirmed: 0 })
  const [stepUp, setStepUp] = useState(null)
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [otpModalOpen, setOtpModalOpen] = useState(false)
  const [pendingGrantId, setPendingGrantId] = useState('')

  const loadAssets = useCallback(async ({ keepLoading = false } = {}) => {
    if (keepLoading) setLoading(true)
    setError('')
    try {
      const res = await getBeneficiaryAssets({ status: statusFilter, search: search.trim() })
      setItems(res.items || [])
      setStats(res.stats || { total: 0, pendingReceipt: 0, confirmed: 0 })
      setStepUp(res.stepUp || null)
    } catch (err) {
      setError(translateApiError(err))
    } finally {
      setLoading(false)
    }
  }, [statusFilter, search])

  useEffect(() => {
    let active = true
    getBeneficiaryAssets({ status: statusFilter, search: search.trim() })
      .then((res) => {
        if (!active) return
        setItems(res.items || [])
        setStats(res.stats || { total: 0, pendingReceipt: 0, confirmed: 0 })
        setStepUp(res.stepUp || null)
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
  }, [statusFilter, search])

  useEffect(() => {
    const onUpdated = () => loadAssets()
    window.addEventListener(STEP_UP_UPDATED_EVENT, onUpdated)
    return () => window.removeEventListener(STEP_UP_UPDATED_EVENT, onUpdated)
  }, [loadAssets])

  const handleOpenGrant = (grantId) => {
    if (stepUp?.verified) {
      navigate(`/beneficiary/assets/${grantId}`)
      return
    }
    setPendingGrantId(grantId)
    setOtpModalOpen(true)
  }

  const handleOtpVerified = (newStatus) => {
    setStepUp(newStatus)
    loadAssets()
    if (pendingGrantId) {
      const targetId = pendingGrantId
      setPendingGrantId('')
      navigate(`/beneficiary/assets/${targetId}`)
    }
  }

  return (
    <div className="av-page">
      <PageHeader
        title="Tài sản được hưởng"
        subtitle="Danh sách các phần tài sản số đã qua thẩm định pháp lý và được mở khóa quyền tiếp nhận dành cho bạn."
        actions={
          <Link to="/beneficiary/receipts" className="av-ghost-btn is-sm">
            <PackageCheck size={16} aria-hidden="true" />
            <span>Quản lý biên nhận</span>
          </Link>
        }
      />

      <StepUpStatusBanner
        stepUp={stepUp}
        loading={loading}
        onOpenStepUp={() => {
          setPendingGrantId('')
          setOtpModalOpen(true)
        }}
      />

      <div className="av-stat-grid">
        <div className="av-stat-card">
          <span className="av-stat-label">Tổng phần tài sản mở khóa</span>
          <strong className="av-stat-value">{stats.total}</strong>
          <span className="av-stat-sub">Đã qua thẩm định và cấp quyền</span>
        </div>
        <div className="av-stat-card">
          <span className="av-stat-label">Chờ xác nhận nhận</span>
          <strong className="av-stat-value">{stats.pendingReceipt}</strong>
          <span className="av-stat-sub">Cần kiểm tra tài liệu và xác nhận</span>
        </div>
        <div className="av-stat-card">
          <span className="av-stat-label">Đã nhận bàn giao</span>
          <strong className="av-stat-value">{stats.confirmed}</strong>
          <span className="av-stat-sub">Đã lưu biên nhận hoàn tất</span>
        </div>
      </div>

      <div className="av-toolbar">
        <div className="av-toolbar-meta">
          Hiển thị <strong>{items.length}</strong> phần tài sản phù hợp
        </div>
        <div className="av-toolbar-controls">
          <div className="av-search-wrap">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              className="av-input"
              placeholder="Tìm tên tài sản, mã hồ sơ, kho di sản..."
              aria-label="Tìm kiếm tài sản được hưởng"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="av-input av-toolbar-select"
            aria-label="Lọc theo trạng thái tiếp nhận"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="PendingReceipt">Chờ xác nhận nhận</option>
            <option value="Confirmed">Đã nhận bàn giao</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="mb-4">
          <Alert variant="error">{error}</Alert>
          <button type="button" className="av-ghost-btn is-sm" onClick={() => loadAssets({ keepLoading: true })}>
            Thử lại
          </button>
        </div>
      )}

      {loading ? (
        <div className="av-panel" aria-busy="true">
          <div className="av-skeleton">
            <div className="av-skeleton-line" style={{ width: '40%' }} />
            <div className="av-skeleton-line" />
            <div className="av-skeleton-line" />
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="av-panel av-empty">
          <span className="av-icon-tile">
            <PackageCheck size={22} aria-hidden="true" />
          </span>
          <h2>Chưa có tài sản phù hợp bộ lọc</h2>
          <p>
            Không tìm thấy phần tài sản bàn giao nào khớp với điều kiện tìm kiếm hiện tại. Bạn có thể xóa bộ lọc để xem toàn bộ danh sách.
          </p>
          {(search || statusFilter) && (
            <button
              type="button"
              className="av-ghost-btn is-sm mt-3"
              onClick={() => {
                setSearch('')
                setStatusFilter('')
              }}
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      ) : (
        <div className="av-ben-grid">
          {items.map((item) => (
            <article key={item.id} className="av-ben-card">
              <div className="av-ben-card-head">
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--av-text-faint)' }}>
                    {item.handoverCode} • {item.vaultName}
                  </div>
                  <h2 className="av-ben-card-title mt-1">{item.assetTitle}</h2>
                </div>
                <StatusBadge status={item.grantStatus} />
              </div>

              <p className="mb-0" style={{ fontSize: 14, color: 'var(--av-text-soft)', lineHeight: 1.6 }}>
                {item.summaryNote}
              </p>

              <div className="av-ben-card-meta">
                <div>
                  <div className="av-kv-label">Chủ sở hữu</div>
                  <div className="av-kv-val">{item.ownerName}</div>
                </div>
                <div>
                  <div className="av-kv-label">Tỷ lệ hưởng</div>
                  <div className="av-kv-val">{item.sharePercentage}%</div>
                </div>
                <div>
                  <div className="av-kv-label">Phân loại</div>
                  <div className="av-kv-val">{item.assetType}</div>
                </div>
                <div>
                  <div className="av-kv-label">Ngày mở khóa</div>
                  <div className="av-kv-val">{formatDateTime(item.unlockedAt)}</div>
                </div>
              </div>

              <div className="d-flex flex-wrap gap-3" style={{ fontSize: 13.5, color: 'var(--av-text-soft)' }}>
                <span className="d-inline-flex align-items-center gap-1">
                  <KeyRound size={15} aria-hidden="true" />
                  <span>{item.secretCount} thông tin giải mã</span>
                </span>
                <span className="d-inline-flex align-items-center gap-1">
                  <FileText size={15} aria-hidden="true" />
                  <span>{item.documentCount} tài liệu đính kèm</span>
                </span>
              </div>

              <div className="av-ben-card-foot">
                <span style={{ fontSize: 13, color: 'var(--av-text-faint)' }}>
                  Biên nhận: <strong>{item.receiptCode}</strong>
                </span>
                <button
                  type="button"
                  className={stepUp?.verified ? 'av-btn is-sm' : 'av-ghost-btn is-sm'}
                  onClick={() => handleOpenGrant(item.id)}
                >
                  {stepUp?.verified ? (
                    <>
                      <ShieldCheck size={15} aria-hidden="true" />
                      <span>Xem chi tiết tài sản</span>
                    </>
                  ) : (
                    <>
                      <Lock size={15} aria-hidden="true" />
                      <span>Xác thực &amp; mở khóa</span>
                    </>
                  )}
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <StepUpOtpModal
        show={otpModalOpen}
        onHide={() => {
          setOtpModalOpen(false)
          setPendingGrantId('')
        }}
        channelHint={stepUp?.channelHint}
        onVerified={handleOtpVerified}
      />
    </div>
  )
}
