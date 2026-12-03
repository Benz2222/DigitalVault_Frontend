import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import ConfirmModal from './ConfirmModal'
import DataTable from './DataTable'
import FilePreviewModal from './FilePreviewModal'
import StatusBadge from './StatusBadge'

describe('Component dùng chung', () => {
  it('StatusBadge hiển thị nhãn tiếng Việt chuẩn theo mã trạng thái', () => {
    render(
      <div>
        <StatusBadge status="PendingVerification" />
        <StatusBadge status="Approved" />
        <StatusBadge status="Received" />
        <StatusBadge status="Rejected" />
      </div>,
    )
    expect(screen.getByText('Chờ thẩm định')).toBeInTheDocument()
    expect(screen.getByText('Đã phê duyệt')).toBeInTheDocument()
    expect(screen.getByText('Đã nhận bàn giao')).toBeInTheDocument()
    expect(screen.getByText('Đã từ chối')).toBeInTheDocument()
  })

  it('DataTable xử lý trạng thái tải, lỗi có thử lại, trống, click dòng và phân trang', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    const onRowClick = vi.fn()
    const onPageChange = vi.fn()

    const columns = [
      { key: 'code', label: 'Mã hồ sơ' },
      { key: 'owner', label: 'Chủ sở hữu' },
    ]

    const { rerender } = render(<DataTable columns={columns} rows={[]} loading />)
    expect(screen.getByLabelText('Đang tải dữ liệu')).toBeInTheDocument()

    rerender(<DataTable columns={columns} rows={[]} error="Không tải được dữ liệu" onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Không tải được dữ liệu')
    await user.click(screen.getByRole('button', { name: 'Thử lại' }))
    expect(onRetry).toHaveBeenCalledTimes(1)

    rerender(<DataTable columns={columns} rows={[]} emptyTitle="Không có hồ sơ nào" />)
    expect(screen.getByText('Không có hồ sơ nào')).toBeInTheDocument()

    rerender(
      <DataTable
        columns={columns}
        rows={[{ id: '1', code: 'HS-001', owner: 'Nguyễn Văn A' }]}
        onRowClick={onRowClick}
        pagination={{ page: 1, pageSize: 1, total: 2, onPageChange }}
      />,
    )
    await user.click(screen.getByText('HS-001'))
    expect(onRowClick).toHaveBeenCalledWith({ id: '1', code: 'HS-001', owner: 'Nguyễn Văn A' })

    expect(screen.getByText('Hiển thị 1–1 trên 2 mục')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Sau' }))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })

  it('ConfirmModal kích hoạt xác nhận, hủy và hiển thị thông báo lỗi', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    const onHide = vi.fn()

    render(
      <ConfirmModal
        show
        onHide={onHide}
        onConfirm={onConfirm}
        title="Xác nhận nhận bàn giao"
        message="Bạn có chắc chắn đã tiếp nhận đầy đủ tài sản và tài liệu?"
        error="Phiên xác thực đã hết hạn"
        confirmLabel="Xác nhận nhận"
      />,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Phiên xác thực đã hết hạn')
    await user.click(screen.getByRole('button', { name: 'Xác nhận nhận' }))
    expect(onConfirm).toHaveBeenCalledTimes(1)

    await user.click(screen.getByRole('button', { name: 'Hủy' }))
    expect(onHide).toHaveBeenCalledTimes(1)
  })

  it('FilePreviewModal hiển thị thông tin tệp, nội dung văn bản và nút đóng', async () => {
    const user = userEvent.setup()
    const onHide = vi.fn()

    render(
      <FilePreviewModal
        show
        onHide={onHide}
        file={{
          fileName: 'giay-ban-giao.txt',
          documentType: 'Tài liệu bàn giao',
          fileSize: 2048,
          uploadedAt: '2026-12-01T08:30:00.000Z',
          uploadedBy: 'Nguyễn Minh Khang',
          verified: true,
          previewText: 'BIÊN BẢN BÀN GIAO TÀI SẢN SỐ\nMã hồ sơ: HS-2026-003',
        }}
      />,
    )

    expect(screen.getByText('giay-ban-giao.txt')).toBeInTheDocument()
    expect(screen.getByText('2 KB')).toBeInTheDocument()
    expect(screen.getByText('Chữ ký số hợp lệ')).toBeInTheDocument()
    expect(screen.getByText(/Mã hồ sơ: HS-2026-003/)).toBeInTheDocument()

    const closeButtons = screen.getAllByRole('button', { name: 'Đóng' })
    await user.click(closeButtons[closeButtons.length - 1])
    expect(onHide).toHaveBeenCalledTimes(1)
  })
})
