import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight, Bell, BellOff, CheckCheck, FileCheck2, FolderHeart, RotateCcw, Search, Settings2, ShieldAlert,
} from 'lucide-react'
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../../callapi/notificationApi'
import Alert from '../../components/common/Alert'
import AvModal from '../../components/common/AvModal'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import { translateApiError } from '../../utils/apiErrors'
import { formatDateTime, formatRelativeTime } from '../../utils/formatters'
import { roleForPath } from '../../utils/roleRoutes'

const PAGE_SIZE = 6

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'Tất cả phân loại' },
  { value: 'Handover', label: 'Bàn giao di sản' },
  { value: 'Verification', label: 'Thẩm định pháp lý' },
  { value: 'Asset', label: 'Tài sản số' },
  { value: 'Security', label: 'Bảo mật' },
  { value: 'System', label: 'Hệ thống' },
]

const CATEGORY_ICONS = {
  Handover: FolderHeart,
  Verification: FileCheck2,
  Asset: Bell,
  Security: ShieldAlert,
  System: Settings2,
}

const ROLE_SUBTITLES = {
  Owner: 'Theo dõi phân bổ tài sản, lượt truy cập kho lưu trữ và cập nhật bảo mật tài khoản.',
  Executor: 'Nhận thông báo kích hoạt bàn giao, kết quả thẩm định pháp lý và tiến độ hồ sơ.',
  LegalVerifier: 'Theo dõi hồ sơ mới nộp chờ thẩm định và tài liệu bổ sung từ người thi hành.',
  Beneficiary: 'Nhận thông báo ngay khi có tài sản số được mở quyền bàn giao và biên nhận xác nhận.',
  Admin: 'Theo dõi cảnh báo bảo mật, tài khoản mới và tình trạng vận hành hệ thống.',
}

export default function NotificationsPage({ role }) {
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [reloadTick, setReloadTick] = useState(0)

  const [data, setData] = useState({ items: [], total: 0, totalAll: 0, unreadCount: 0, urgentUnreadCount: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [markingAll, setMarkingAll] = useState(false)
  const [markingId, setMarkingId] = useState(null)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    let cancelled = false
    getNotifications({
      role,
      status: statusFilter,
      category: categoryFilter,
      search: search.trim() || undefined,
      page,
      pageSize: PAGE_SIZE,
    })
      .then((res) => {
        if (cancelled) return
        setData(res)
        setError('')
      })
      .catch((err) => {
        if (cancelled) return
        setError(translateApiError(err))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [role, statusFilter, categoryFilter, search, page, reloadTick])

  const refresh = () => {
    setLoading(true)
    setError('')
    setReloadTick((t) => t + 1)
  }

  const handleStatusChange = (nextStatus) => {
    if (nextStatus === statusFilter) return
    setLoading(true)
    setStatusFilter(nextStatus)
    setPage(1)
  }

  const handleCategoryChange = (e) => {
    setLoading(true)
    setCategoryFilter(e.target.value)
    setPage(1)
  }

  const handleSearchChange = (e) => {
    setLoading(true)
    setSearch(e.target.value)
    setPage(1)
  }

  const handlePageChange = (nextPage) => {
    setLoading(true)
    setPage(nextPage)
  }

  const handleMarkRead = async (item, { keepSelected = false } = {}) => {
    if (!item || item.isRead) return
    setActionError('')
    setMarkingId(item.id)
    try {
      const updatedRes = await markNotificationRead(item.id)
      const updated = updatedRes?.id ? updatedRes : { ...item, isRead: true, readAt: new Date().toISOString() }
      setData((prev) => {
        const nextItems = statusFilter === 'unread'
          ? prev.items.filter((n) => n.id !== item.id)
          : prev.items.map((n) => (n.id === item.id ? updated : n))
        const wasUrgent = item.priority === 'High' || item.priority === 'Critical'
        return {
          ...prev,
          items: nextItems,
          total: statusFilter === 'unread' ? Math.max(0, prev.total - 1) : prev.total,
          unreadCount: Math.max(0, prev.unreadCount - 1),
          urgentUnreadCount: wasUrgent ? Math.max(0, prev.urgentUnreadCount - 1) : prev.urgentUnreadCount,
        }
      })
      if (keepSelected) setSelected(updated)
    } catch (err) {
      setActionError(translateApiError(err))
    } finally {
      setMarkingId(null)
    }
  }

  const handleOpenDetail = (item) => {
    setSelected(item)
    if (!item.isRead) void handleMarkRead(item, { keepSelected: true })
  }

  const handleMarkAllRead = async () => {
    if (data.unreadCount === 0) return
    setActionError('')
    setMarkingAll(true)
    try {
      await markAllNotificationsRead(role)
      refresh()
    } catch (err) {
      setActionError(translateApiError(err))
    } finally {
      setMarkingAll(false)
    }
  }

  const handleNavigateTarget = (item) => {
    if (!item?.targetUrl) return
    if (roleForPath(item.targetUrl) !== role) return
    setSelected(null)
    navigate(item.targetUrl)
  }

  const totalPages = Math.max(1, Math.ceil((data.total || 0) / PAGE_SIZE))
  const startItem = data.total > 0 ? (page - 1) * PAGE_SIZE + 1 : 0
  const endItem = Math.min(data.total, page * PAGE_SIZE)
  const canNavigateSelected = Boolean(selected?.targetUrl && roleForPath(selected.targetUrl) === role)

  return (
    <>
      <PageHeader
        title="Thông báo"
        subtitle={ROLE_SUBTITLES[role] || 'Theo dõi các cập nhật nghiệp vụ mới nhất dành cho tài khoản của bạn.'}
        actions={(
          <button
            type="button"
            className="av-ghost-btn is-sm"
            onClick={handleMarkAllRead}
            disabled={markingAll || data.unreadCount === 0}
          >
            <CheckCheck size={16} aria-hidden="true" />
            <span>{markingAll ? 'Đang cập nhật...' : 'Đánh dấu tất cả đã đọc'}</span>
          </button>
        )}
      />

      <div className="av-stat-grid">
        <div className="av-stat-card">
          <span className="av-stat-label">Tổng thông báo</span>
          <strong className="av-stat-value">{data.totalAll ?? data.total}</strong>
          <span className="av-stat-sub">Thuộc cổng làm việc hiện tại</span>
        </div>
        <div className="av-stat-card">
          <span className="av-stat-label">Chưa đọc</span>
          <strong className="av-stat-value">{data.unreadCount}</strong>
          <span className="av-stat-sub">Cập nhật mới chờ xem</span>
        </div>
        <div className="av-stat-card">
          <span className="av-stat-label">Cần chú ý</span>
          <strong className="av-stat-value">{data.urgentUnreadCount}</strong>
          <span className="av-stat-sub">Mức ưu tiên cao hoặc khẩn cấp</span>
        </div>
      </div>

      <Alert variant="error">{actionError}</Alert>

      <div className="av-toolbar">
        <div className="av-filter-tabs" role="tablist" aria-label="Lọc trạng thái thông báo">
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'all'}
            className={`av-filter-tab ${statusFilter === 'all' ? 'is-active' : ''}`.trim()}
            onClick={() => handleStatusChange('all')}
          >
            Tất cả
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'unread'}
            className={`av-filter-tab ${statusFilter === 'unread' ? 'is-active' : ''}`.trim()}
            onClick={() => handleStatusChange('unread')}
          >
            Chưa đọc ({data.unreadCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={statusFilter === 'read'}
            className={`av-filter-tab ${statusFilter === 'read' ? 'is-active' : ''}`.trim()}
            onClick={() => handleStatusChange('read')}
          >
            Đã đọc
          </button>
        </div>

        <div className="av-toolbar-controls">
          <select
            aria-label="Lọc theo phân loại"
            className="av-input av-toolbar-select"
            value={categoryFilter}
            onChange={handleCategoryChange}
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>

          <div className="av-search-wrap">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              className="av-input"
              aria-label="Tìm kiếm thông báo"
              placeholder="Tìm tiêu đề, mã hồ sơ..."
              value={search}
              onChange={handleSearchChange}
            />
          </div>
        </div>
      </div>

      {error ? (
        <div className="av-panel">
          <Alert variant="error">{error}</Alert>
          <div className="d-flex justify-content-end">
            <button type="button" className="av-ghost-btn is-sm" onClick={refresh}>
              <RotateCcw size={16} aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          </div>
        </div>
      ) : loading ? (
        <div className="av-panel av-notif-panel" aria-busy="true" aria-label="Đang tải danh sách thông báo">
          <div className="av-skeleton">
            <div className="av-skeleton-line" style={{ width: '55%' }} />
            <div className="av-skeleton-line" />
            <div className="av-skeleton-line" style={{ width: '82%' }} />
            <div className="av-skeleton-line" />
          </div>
        </div>
      ) : data.items.length === 0 ? (
        <div className="av-panel av-empty">
          <span className="av-icon-tile">
            <BellOff size={22} aria-hidden="true" />
          </span>
          <h2>Không có thông báo phù hợp</h2>
          <p>Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm để xem các cập nhật khác.</p>
        </div>
      ) : (
        <div className="av-panel av-notif-panel">
          <ul className="av-notif-list">
            {data.items.map((item) => {
              const Icon = CATEGORY_ICONS[item.category] ?? Bell
              const showPriority = item.priority === 'High' || item.priority === 'Critical'
              return (
                <li key={item.id} className={`av-notif-item ${!item.isRead ? 'is-unread' : ''}`.trim()}>
                  <span className="av-notif-dot" aria-hidden="true" />
                  <span className="av-icon-tile">
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div className="av-notif-body">
                    <div className="av-notif-head">
                      <h2 className="av-notif-title">{item.title}</h2>
                      <span className="av-notif-time" title={formatDateTime(item.createdAt)}>
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>
                    <p className="av-notif-summary">{item.summary}</p>
                    <div className="av-notif-meta">
                      <StatusBadge status={item.category} dot={false} />
                      {showPriority && <StatusBadge status={item.priority} />}
                      {item.referenceCode && <span className="av-notif-code">{item.referenceCode}</span>}
                      <div className="av-notif-actions">
                        {!item.isRead && (
                          <button
                            type="button"
                            className="av-ghost-btn is-sm"
                            disabled={markingId === item.id}
                            onClick={() => handleMarkRead(item)}
                          >
                            Đánh dấu đã đọc
                          </button>
                        )}
                        <button
                          type="button"
                          className="av-btn is-sm"
                          onClick={() => handleOpenDetail(item)}
                        >
                          Xem chi tiết
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>

          {data.total > 0 && (
            <div className="av-pagination">
              <span className="av-pagination-info">
                Hiển thị {startItem}–{endItem} trên {data.total} thông báo
              </span>
              {totalPages > 1 && (
                <div className="av-pagination-btns">
                  <button
                    type="button"
                    className="av-ghost-btn is-sm"
                    disabled={page <= 1}
                    onClick={() => handlePageChange(page - 1)}
                  >
                    Trước
                  </button>
                  <span className="fs-14 av-muted px-2">
                    Trang {page} / {totalPages}
                  </span>
                  <button
                    type="button"
                    className="av-ghost-btn is-sm"
                    disabled={page >= totalPages}
                    onClick={() => handlePageChange(page + 1)}
                  >
                    Sau
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <AvModal
        show={Boolean(selected)}
        onHide={() => setSelected(null)}
        title={selected?.title || 'Chi tiết thông báo'}
        subtitle={selected ? `Gửi lúc ${formatDateTime(selected.createdAt)}` : undefined}
        footer={(
          <>
            <button type="button" className="av-ghost-btn is-sm" onClick={() => setSelected(null)}>
              Đóng
            </button>
            {canNavigateSelected && (
              <button
                type="button"
                className="av-btn is-sm"
                onClick={() => handleNavigateTarget(selected)}
              >
                <span>Đi tới mục liên quan</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            )}
          </>
        )}
      >
        {selected && (
          <>
            <div className="av-notif-detail-meta">
              <StatusBadge status={selected.category} dot={false} />
              <StatusBadge status={selected.priority} />
              {selected.referenceCode && <span className="av-notif-code">{selected.referenceCode}</span>}
              <StatusBadge
                status={selected.isRead ? 'Completed' : 'PendingVerification'}
                label={selected.isRead ? 'Đã đọc' : 'Chưa đọc'}
              />
            </div>
            <p className="av-notif-detail-body">{selected.content || selected.summary}</p>
          </>
        )}
      </AvModal>
    </>
  )
}
