import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { History, RotateCcw, ShieldCheck } from 'lucide-react'
import * as legalApi from '../../callapi/legalApi'
import DataTable from '../../components/common/DataTable'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import { translateApiError } from '../../utils/apiErrors'
import { formatDateTime } from '../../utils/formatters'
import { REVIEW_STATUS, caseStatusMeta, reviewStatusMeta } from '../../utils/handoverStatus'
import '../../styles/executor.css'

const PAGE_SIZE = 10
const DECISIONS = ['Approved', 'Rejected', 'Additional_Info']

/** /verifier/history — lịch sử các quyết định thẩm định (GET /legal/history, phân trang phía BE). */
export default function LegalHistoryPage() {
  const navigate = useNavigate()
  const [decision, setDecision] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState({ items: [], totalCount: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let cancelled = false
    legalApi.listHistory({ decision: decision || undefined, page, pageSize: PAGE_SIZE })
      .then((res) => {
        if (cancelled) return
        setData({ items: res?.items ?? [], totalCount: res?.totalCount ?? 0 })
        setError('')
      })
      .catch((err) => {
        if (!cancelled) setError(translateApiError(err))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [decision, page, reloadTick])

  const choose = (value) => {
    setDecision(value)
    setPage(1)
    setLoading(true)
  }

  const columns = [
    { key: 'caseNumber', label: 'Mã hồ sơ', render: (h) => <strong className="av-mono">{h.caseNumber}</strong> },
    { key: 'vaultName', label: 'Kho', render: (h) => (<><div>{h.vaultName}</div><div className="av-muted fs-14">{h.ownerName}</div></>) },
    { key: 'round', label: 'Vòng', render: (h) => h.round },
    { key: 'decision', label: 'Quyết định', render: (h) => <StatusBadge {...reviewStatusMeta(h.decision)} /> },
    { key: 'caseStatus', label: 'Hồ sơ hiện tại', render: (h) => <StatusBadge {...caseStatusMeta(h.caseStatus)} dot={false} /> },
    {
      key: 'signature',
      label: 'Ký số',
      render: (h) => (h.signature
        ? <span className="d-inline-flex align-items-center gap-1 fs-14"><ShieldCheck size={14} aria-hidden="true" /> Đã ký</span>
        : <span className="av-muted fs-14">—</span>),
    },
    { key: 'reviewedAt', label: 'Thời điểm', render: (h) => formatDateTime(h.reviewedAt) },
  ]

  return (
    <div className="ex-page">
      <PageHeader
        title="Lịch sử thẩm định"
        subtitle="Các quyết định bạn đã đưa ra: duyệt, từ chối, yêu cầu bổ sung."
        actions={(
          <button type="button" className="av-ghost-btn is-sm" onClick={() => { setLoading(true); setReloadTick((t) => t + 1) }} disabled={loading}>
            <RotateCcw size={16} aria-hidden="true" /> Làm mới
          </button>
        )}
      />

      <div className="av-toolbar">
        <div className="av-filter-tabs" role="tablist" aria-label="Lọc theo quyết định">
          {['', ...DECISIONS].map((d) => (
            <button
              key={d || 'all'}
              type="button"
              role="tab"
              aria-selected={decision === d}
              className={`av-filter-tab ${decision === d ? 'is-active' : ''}`.trim()}
              onClick={() => choose(d)}
            >
              {d ? REVIEW_STATUS[d].label : 'Tất cả'}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={data.items}
        rowKey="verificationId"
        loading={loading}
        error={error}
        onRetry={() => { setLoading(true); setReloadTick((t) => t + 1) }}
        emptyIcon={History}
        emptyTitle={decision ? 'Không có quyết định phù hợp' : 'Chưa có quyết định thẩm định nào'}
        onRowClick={(h) => navigate(`/verifier/cases/${h.caseId}`)}
        pagination={{ page, pageSize: PAGE_SIZE, total: data.totalCount, onPageChange: (p) => { setPage(p); setLoading(true) } }}
        caption="Lịch sử thẩm định"
      />
    </div>
  )
}
