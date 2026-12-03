import { Inbox, RotateCcw } from 'lucide-react'
import Alert from './Alert'

/**
 * Bảng dữ liệu chuẩn: hỗ trợ trạng thái đang tải, lỗi (kèm thử lại), trống,
 * click theo dòng (chuột & bàn phím) và phân trang.
 */
export default function DataTable({
  columns,
  rows = [],
  rowKey = 'id',
  loading = false,
  error = '',
  onRetry,
  emptyIcon: EmptyIcon = Inbox,
  emptyTitle = 'Chưa có dữ liệu',
  emptyDescription = '',
  emptyAction = null,
  onRowClick,
  pagination,
  caption,
}) {
  if (error) {
    return (
      <div className="av-panel">
        <Alert variant="error">{error}</Alert>
        {onRetry && (
          <div className="d-flex justify-content-end">
            <button type="button" className="av-ghost-btn is-sm" onClick={onRetry}>
              <RotateCcw size={16} aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          </div>
        )}
      </div>
    )
  }

  if (loading) {
    return (
      <div className="av-table-wrap" aria-busy="true" aria-label="Đang tải dữ liệu">
        <div className="av-skeleton">
          <div className="av-skeleton-line" style={{ width: '42%' }} />
          <div className="av-skeleton-line" />
          <div className="av-skeleton-line" />
          <div className="av-skeleton-line" />
          <div className="av-skeleton-line" style={{ width: '78%' }} />
        </div>
      </div>
    )
  }

  if (!rows.length) {
    return (
      <div className="av-panel av-empty">
        <span className="av-icon-tile">
          <EmptyIcon size={22} aria-hidden="true" />
        </span>
        <h2>{emptyTitle}</h2>
        {emptyDescription && <p>{emptyDescription}</p>}
        {emptyAction && <div className="mt-3">{emptyAction}</div>}
      </div>
    )
  }

  const resolveKey = (row, idx) => (typeof rowKey === 'function' ? rowKey(row, idx) : row?.[rowKey] ?? idx)

  const handleRowKeyDown = (event, row) => {
    if (!onRowClick) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onRowClick(row)
    }
  }

  const totalPages = pagination ? Math.max(1, Math.ceil((pagination.total || 0) / (pagination.pageSize || 10))) : 1
  const startItem = pagination && pagination.total > 0 ? (pagination.page - 1) * pagination.pageSize + 1 : 0
  const endItem = pagination ? Math.min(pagination.total, pagination.page * pagination.pageSize) : 0

  return (
    <div className="av-table-wrap">
      <table className="av-table">
        {caption && <caption className="visually-hidden">{caption}</caption>}
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} style={col.width ? { width: col.width } : undefined} className={col.headerClassName}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr
              key={resolveKey(row, idx)}
              className={onRowClick ? 'av-table-row-click' : undefined}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              onKeyDown={onRowClick ? (e) => handleRowKeyDown(e, row) : undefined}
              tabIndex={onRowClick ? 0 : undefined}
            >
              {columns.map((col) => (
                <td key={col.key} className={col.cellClassName}>
                  {col.render ? col.render(row) : row?.[col.key] ?? '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {pagination && pagination.total > 0 && (
        <div className="av-pagination">
          <span className="av-pagination-info">
            Hiển thị {startItem}–{endItem} trên {pagination.total} mục
          </span>
          {totalPages > 1 && (
            <div className="av-pagination-btns">
              <button
                type="button"
                className="av-ghost-btn is-sm"
                disabled={pagination.page <= 1}
                onClick={() => pagination.onPageChange(pagination.page - 1)}
              >
                Trước
              </button>
              <span className="fs-14 av-muted px-2">
                Trang {pagination.page} / {totalPages}
              </span>
              <button
                type="button"
                className="av-ghost-btn is-sm"
                disabled={pagination.page >= totalPages}
                onClick={() => pagination.onPageChange(pagination.page + 1)}
              >
                Sau
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
