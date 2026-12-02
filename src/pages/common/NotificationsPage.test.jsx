import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../../test/renderApp'

const PASSWORD = 'Owner@123456'

async function loginAs(user, email) {
  const banner = await screen.findByRole('banner')
  await user.click(within(banner).getByRole('button', { name: 'Đăng nhập' }))
  const form = await screen.findByRole('form', { name: 'Đăng nhập' })
  await user.type(within(form).getByLabelText('Email'), email)
  await user.type(within(form).getByLabelText('Mật khẩu'), PASSWORD)
  await user.click(within(form).getByRole('button', { name: 'Đăng nhập' }))
}

const currentPath = () => screen.getByTestId('location').textContent

describe('Thông báo nghiệp vụ', () => {
  it('hiển thị số lượng chưa đọc trên thanh bên, lọc và tìm kiếm đúng theo cổng Người thi hành', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await loginAs(user, 'executor@example.com')

    await waitFor(() => expect(currentPath()).toBe('/executor/orders'))
    expect(await screen.findByLabelText('2 thông báo chưa đọc')).toHaveTextContent('2')

    await user.click(screen.getByRole('link', { name: /Thông báo/i }))
    await waitFor(() => expect(currentPath()).toBe('/executor/mailbox'))

    expect(await screen.findByText('Kích hoạt quy trình bàn giao hồ sơ HS-2026-001')).toBeInTheDocument()
    expect(screen.getByText('Yêu cầu bổ sung tài liệu cho hồ sơ HS-2026-002')).toBeInTheDocument()
    // Không hiển thị thông báo thuộc cổng khác
    expect(screen.queryByText('Hồ sơ HS-2026-004 mới nộp chờ thẩm định')).not.toBeInTheDocument()
    expect(screen.queryByText('Cảnh báo nhiều lần đăng nhập sai liên tiếp')).not.toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /Chưa đọc/i }))
    await waitFor(() => {
      expect(screen.queryByText('Hoàn tất bàn giao hồ sơ HS-2025-089')).not.toBeInTheDocument()
    })

    const searchInput = screen.getByLabelText('Tìm kiếm thông báo')
    await user.type(searchInput, 'HS-2026-001')

    expect(await screen.findByText('Kích hoạt quy trình bàn giao hồ sơ HS-2026-001')).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.queryByText('Yêu cầu bổ sung tài liệu cho hồ sơ HS-2026-002')).not.toBeInTheDocument()
    })
  })

  it('xem chi tiết tự đánh dấu đã đọc, cập nhật huy hiệu và điều hướng đúng mục liên quan', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await loginAs(user, 'executor@example.com')

    await waitFor(() => expect(currentPath()).toBe('/executor/orders'))
    await user.click(screen.getByRole('link', { name: /Thông báo/i }))
    await waitFor(() => expect(currentPath()).toBe('/executor/mailbox'))

    const targetItem = (await screen.findByText('Kích hoạt quy trình bàn giao hồ sơ HS-2026-001')).closest('li')
    await user.click(within(targetItem).getByRole('button', { name: 'Xem chi tiết' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText(/Hồ sơ di sản số HS-2026-001/)).toBeInTheDocument()
    expect(await screen.findByLabelText('1 thông báo chưa đọc')).toHaveTextContent('1')

    await user.click(within(dialog).getByRole('button', { name: /Đi tới mục liên quan/i }))
    await waitFor(() => expect(currentPath()).toBe('/executor/orders'))
  })

  it('đánh dấu tất cả đã đọc làm sạch bộ đếm và tách biệt thông báo giữa các vai trò', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await loginAs(user, 'verifier@example.com')

    await waitFor(() => expect(currentPath()).toBe('/verifier/pending'))
    expect(await screen.findByLabelText('2 thông báo chưa đọc')).toHaveTextContent('2')

    await user.click(screen.getByRole('link', { name: /Thông báo/i }))
    await waitFor(() => expect(currentPath()).toBe('/verifier/notifications'))

    expect(await screen.findByText('Hồ sơ HS-2026-004 mới nộp chờ thẩm định')).toBeInTheDocument()
    expect(screen.queryByText('Kích hoạt quy trình bàn giao hồ sơ HS-2026-001')).not.toBeInTheDocument()

    const markAllBtn = screen.getByRole('button', { name: 'Đánh dấu tất cả đã đọc' })
    await user.click(markAllBtn)

    await waitFor(() => {
      expect(screen.queryByLabelText(/thông báo chưa đọc/i)).not.toBeInTheDocument()
      expect(markAllBtn).toBeDisabled()
    })
  })
})
