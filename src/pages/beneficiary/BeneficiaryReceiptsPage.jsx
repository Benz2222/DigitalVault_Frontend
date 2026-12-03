import { useCallback, useEffect, useMemo, useState } from 'react'
import { CheckCircle2, FileCheck2, Search } from 'lucide-react'
import { getBeneficiaryReceipts } from '../../callapi/beneficiaryApi'
import ReceiptDetailModal from '../../components/beneficiary/ReceiptDetailModal'
import Alert from '../../components/common/Alert'
import DataTable from '../../components/common/DataTable'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import { translateApiError } from '../../utils/apiErrors'
import { formatDateTime } from '../../utils/formatters'

/** Trang quản lý biên nhận và xác nhận hoàn tất bàn giao tài sản số cho Người thụ hưởng. */
export default function BeneficiaryReceiptsPage() {
  const [items, setItems] = useState([])
  const [stats, setStats] = useState({ total: 0, pending: 0, confirmed: 0 })
  const [statusFilter, setStatusFilter] = useState('')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedReceipt, setSelectedReceipt] = useState(null)
  const [banner, setBanner] = useState('')

  const loadReceipts = useCallback(async ({ keepLoading = false } = {}) => {
    if (keepLoading) setLoading(true)
    setError('')
    try {
      const res = await getBeneficiaryReceipts()
      setItems(res.items || [])
      setStats(res.stats || { total: 0, pending: 0, confirmed: 0 })
    } catch (err) {
      setError(translateApiError(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    getBeneficiaryReceipts()
      .then((res) => {
        if (!active) return
        setItems(res.items || [])
        setStats(res.stats || { total: 0, pending: 0, confirmed: 0 })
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

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items.filter((item) => {
      if (statusFilter && item.grantStatus !== statusFilter) return false
      if (q) {
        const hay = `${item.receiptCode} ${item.handoverCode} ${item.assetTitle} ${item.vaultName}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [items, statusFilter, search])

  const handleConfirmed = (res) => {
    setBanner(
      res.caseCompleted
        ? `Đã xác nhận biên nhận ${res.receipt.receiptCode}. Tất cả tài sản thuộc hồ sơ ${res.receipt.handoverCode} đã hoàn tất bàn giao.`
        : `Đã ghi nhận xác nhận cho biên nhận ${res.receipt.receiptCode}.`,
    )
    loadReceipts()
  }

  const columns = [
    {
      key: 'receiptCode',
      header: 'Mã biên nhận',
      render: (row) => (
        <div>
          <div className="fw-bold" style={{ color: 'var(--av-text)' }}>
            {row.receiptCode}
          </div>
          <div style={{ fontSize: 12.5, color: 'var(--av-text-faint)' }}>
            Hồ sơ {row.handoverCode}
          </div>
        </div>
      ),
    },
    {
      key: 'assetTitle',
      header: 'Tài sản số bàn giao',
      render: (row) => (
        <div>
          <div className="fw-semibold" style={{ color: 'var(--av-text)' }}>
            {row.assetTitle}
          </div>
          <div style={{ fontSize: 13, color: 'var(--av-text-soft)' }}>
            {row.vaultName} • {row.sharePercentage}%
          </div>
        </div>
      ),
    },
    {
      key: 'grantStatus',
      header: 'Trạng thái',
      render: (row) => <StatusBadge status={row.grantStatus} />,
    },
    {
      key: 'handoverStatus',
      header: 'Hồ sơ',
      render: (row) => <StatusBadge status={row.handoverStatus} />,
    },
    {
      key: 'time',
      header: 'Mốc thời gian',
      render: (row) => (
        <span style={{ fontSize: 13.5, color: 'var(--av-text-soft)' }}>
          {row.receiptConfirmedAt
            ? `Xác nhận ${formatDateTime(row.receiptConfirmedAt)}`
            : `Mở khóa ${formatDateTime(row.unlockedAt)}`}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Thao tác',
      align: 'right',
      render: (row) => (
        <button
          type="button"
          className={row.grantStatus === 'PendingReceipt' ? 'av-btn is-sm' : 'av-ghost-btn is-sm'}
          onClick={(e) => {
            e.stopPropagation()
            setSelectedReceipt(row)
          }}
        >
          {row.grantStatus === 'PendingReceipt' ? (
            <>
              <CheckCircle2 size={15} aria-hidden="true" />
              <span>Xác nhận nhận</span>
            </>
          ) : (
            <span>Xem chứng từ</span>
          )}
        </button>
      ),
    },
  ]

  return (
    <div className="av-page">
      <PageHeader
        title="Biên nhận bàn giao"
        subtitle="Kiểm tra chứng từ bàn giao, xác nhận đã tiếp nhận tài sản an toàn và tra cứu lịch sử đóng hồ sơ."
      />

      {banner && <Alert variant="success">{banner}</Alert>}

      <div className="av-stat-grid">
        <div className="av-stat-card">
          <span className="av-stat-label">Tổng biên nhận</span>
          <strong className="av-stat-value">{stats.total}</strong>
          <span className="av-stat-sub">Biên nhận thuộc quyền của bạn</span>
        </div>
        <div className="av-stat-card">
          <span className="av-stat-label">Chờ xác nhận</span>
          <strong className="av-stat-value">{stats.pending}</strong>
          <span className="av-stat-sub">Cần xác nhận sau khi kiểm tra</span>
        </div>
        <div className="av-stat-card">
          <span className="av-stat-label">Đã hoàn tất</span>
          <strong className="av-stat-value">{stats.confirmed}</strong>
          <span className="av-stat-sub">Đã lưu chứng từ kiểm toán</span>
        </div>
      </div>

      <div className="av-toolbar">
        <div className="av-toolbar-meta">
          Hiển thị <strong>{filteredItems.length}</strong> biên nhận bàn giao
        </div>
        <div className="av-toolbar-controls">
          <div className="av-search-wrap">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              className="av-input"
              placeholder="Tìm mã biên nhận, tài sản, hồ sơ..."
              aria-label="Tìm kiếm biên nhận"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="av-input av-toolbar-select"
            aria-label="Lọc trạng thái biên nhận"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="PendingReceipt">Chờ xác nhận nhận</option>
            <option value="Confirmed">Đã nhận bàn giao</option>
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={filteredItems}
        rowKey="grantId"
        loading={loading}
        error={error}
        onRetry={() => loadReceipts({ keepLoading: true })}
        onRowClick={(row) => setSelectedReceipt(row)}
        emptyIcon={FileCheck2}
        emptyTitle="Chưa có biên nhận bàn giao"
        emptyDescription="Biên nhận bàn giao sẽ xuất hiện tại đây khi có tài sản số được mở khóa cho bạn."
        caption="Danh sách biên nhận bàn giao tài sản số"
      />

      <ReceiptDetailModal
        show={!!selectedReceipt}
        onHide={() => setSelectedReceipt(null)}
        receipt={selectedReceipt}
        onConfirmed={handleConfirmed}
      />
    </div>
  )
}
