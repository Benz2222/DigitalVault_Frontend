import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FolderOpen, RotateCcw, Search } from 'lucide-react'
import * as legalApi from '../../callapi/legalApi'
import DataTable from '../../components/common/DataTable'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import { translateApiError } from '../../utils/apiErrors'
import { formatDateTime } from '../../utils/formatters'
import { LEGAL_CASE_GROUPS, caseStatusMeta } from '../../utils/handoverStatus'
import '../../styles/executor.css'

const PAGE_SIZE = 10

/** Cấu hình từng mục menu của cổng Người thẩm định. */
const GROUP_CONFIG = {
  pending: {
    title: 'Hồ sơ chờ thẩm định',
    subtitle: 'Hồ sơ người thi hành đã gửi, đang chờ bạn duyệt, từ chối hoặc yêu cầu bổ sung.',
    dateLabel: 'Ngày gửi',
    date: (c) => c.submittedAt ?? c.initiatedAt,
    empty: 'Không có hồ sơ nào chờ thẩm định',
  },
  'additional-requests': {
    title: 'Yêu cầu bổ sung',
    subtitle: 'Hồ sơ bạn đã yêu cầu bổ sung, đang chờ người thi hành nộp thêm giấy tờ.',
    dateLabel: 'Ngày yêu cầu',
    date: (c) => c.reviewedAt ?? c.submittedAt,
    empty: 'Không có hồ sơ nào đang chờ bổ sung',
  },
  rejected: {
    title: 'Hồ sơ bị từ chối',
    subtitle: 'Hồ sơ bạn đã từ chối. Người thi hành có thể sửa và gửi lại.',
    dateLabel: 'Ngày từ chối',
    date: (c) => c.reviewedAt ?? c.submittedAt,
    empty: 'Chưa có hồ sơ nào bị từ chối',
  },
  approved: {
    title: 'Đã duyệt',
    subtitle: 'Hồ sơ đã duyệt pháp lý, gồm cả hồ sơ đang bàn giao và đã hoàn tất.',
    dateLabel: 'Ngày duyệt',
    date: (c) => c.reviewedAt ?? c.releasedAt ?? c.submittedAt,
    empty: 'Chưa có hồ sơ nào được duyệt',
  },
}

const normalize = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Danh sách hồ sơ thẩm định theo nhóm (`pending` | `additional-requests` | `rejected` | `approved`). */
export default function LegalCaseListPage({ group }) {
  const navigate = useNavigate()
  const config = GROUP_CONFIG[group]
  const statuses = LEGAL_CASE_GROUPS[group]
  const [cases, setCases] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [shownGroup, setShownGroup] = useState(group)

  // Đổi mục menu (cùng component) → xoá bộ lọc cũ ngay khi render.
  if (group !== shownGroup) {
    setShownGroup(group)
    setSearch('')
    setStatusFilter('all')
    setPage(1)
    setLoading(true)
  }

  useEffect(() => {
    let cancelled = false
    legalApi.listCasesByStatuses(statuses)
      .then((list) => {
        if (cancelled) return
        setCases(list)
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
  }, [statuses, reloadTick])

  const filtered = useMemo(() => {
    const q = normalize(search.trim())
    return cases.filter((c) => (statusFilter === 'all' || c.status === statusFilter)
      && (!q || [c.caseNumber, c.vaultName, c.ownerName, c.executorName].some((v) => normalize(v).includes(q))))
  }, [cases, search, statusFilter])

  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const reload = () => {
    setLoading(true)
    setReloadTick((t) => t + 1)
  }

  const columns = [
    { key: 'caseNumber', label: 'Mã hồ sơ', render: (c) => <strong className="av-mono">{c.caseNumber}</strong> },
    { key: 'vaultName', label: 'Kho', render: (c) => (<><div>{c.vaultName}</div><div className="av-muted fs-14">{c.ownerName}</div></>) },
    { key: 'executorName', label: 'Người thi hành', render: (c) => c.executorName ?? '—' },
    { key: 'round', label: 'Vòng', render: (c) => c.round ?? '—' },
    { key: 'status', label: 'Trạng thái', render: (c) => <StatusBadge {...caseStatusMeta(c.status)} /> },
    { key: 'date', label: config.dateLabel, render: (c) => formatDateTime(config.date(c)) },
  ]

  return (
    <div className="ex-page">
      <PageHeader
        title={config.title}
        subtitle={config.subtitle}
        actions={(
          <button type="button" className="av-ghost-btn is-sm" onClick={reload} disabled={loading}>
            <RotateCcw size={16} aria-hidden="true" /> Làm mới
          </button>
        )}
      />

      <div className="av-toolbar">
        {statuses.length > 1 ? (
          <div className="av-filter-tabs" role="tablist" aria-label="Lọc theo trạng thái">
            {['all', ...statuses].map((s) => (
              <button
                key={s}
                type="button"
                role="tab"
                aria-selected={statusFilter === s}
                className={`av-filter-tab ${statusFilter === s ? 'is-active' : ''}`.trim()}
                onClick={() => {
                  setStatusFilter(s)
                  setPage(1)
                }}
              >
                {s === 'all' ? 'Tất cả' : caseStatusMeta(s).label} ({s === 'all' ? cases.length : cases.filter((c) => c.status === s).length})
              </button>
            ))}
          </div>
        ) : <div />}
        <div className="av-toolbar-controls">
          <div className="av-search-wrap">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              className="av-input"
              aria-label="Tìm hồ sơ"
              placeholder="Tìm mã hồ sơ, kho, chủ sở hữu, người thi hành..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
            />
          </div>
        </div>
      </div>

      <DataTable
        columns={columns}
        rows={pageRows}
        rowKey="caseId"
        loading={loading}
        error={error}
        onRetry={reload}
        emptyIcon={FolderOpen}
        emptyTitle={search || statusFilter !== 'all' ? 'Không tìm thấy hồ sơ phù hợp' : config.empty}
        onRowClick={(c) => navigate(`/verifier/cases/${c.caseId}`)}
        pagination={{ page, pageSize: PAGE_SIZE, total: filtered.length, onPageChange: setPage }}
        caption={config.title}
      />
    </div>
  )
}
