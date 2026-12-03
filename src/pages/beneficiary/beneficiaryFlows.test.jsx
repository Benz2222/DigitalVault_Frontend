import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { DEMO_OTP, DEMO_PASSWORD } from '../../mocks/db'
import { renderApp } from '../../test/renderApp'

async function loginBeneficiary(user) {
  const banner = await screen.findByRole('banner')
  await user.click(within(banner).getByRole('link', { name: 'Đăng nhập' }))
  const form = await screen.findByRole('form', { name: 'Đăng nhập' })
  await user.type(within(form).getByLabelText('Email'), 'beneficiary@example.com')
  await user.type(within(form).getByLabelText('Mật khẩu'), DEMO_PASSWORD)
  await user.click(within(form).getByRole('button', { name: 'Đăng nhập' }))
  await waitFor(() => {
    expect(screen.getByTestId('location').textContent).toBe('/beneficiary/assets')
  })
}

async function completeStepUpOtp(user, code = DEMO_OTP) {
  const dialog = await screen.findByRole('dialog')
  await user.click(within(dialog).getByRole('button', { name: /Gửi mã xác thực OTP/i }))
  const otpInput = await within(dialog).findByLabelText(/Mã xác thực OTP/i)
  await user.type(otpInput, code)
  await user.click(within(dialog).getByRole('button', { name: /Xác nhận OTP/i }))
  return dialog
}

describe('Cổng Người thụ hưởng (tài sản, OTP bổ sung, tiến trình & biên nhận)', () => {
  it('hiển thị đúng danh sách tài sản được mở khóa, lọc trạng thái và ẩn tài sản chưa mở khóa hoặc của người khác (BR-24)', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await loginBeneficiary(user)

    expect(await screen.findByText('Danh mục Ví lạnh Bitcoin & Khóa khôi phục')).toBeInTheDocument()
    expect(screen.getByText('Hồ sơ Sở hữu Cổ phần & Tài khoản Chứng khoán')).toBeInTheDocument()
    expect(screen.getByText('Tài khoản Lưu trữ Gia phả & Ảnh Gia đình')).toBeInTheDocument()

    // BR-24: không hiển thị tài sản chưa thẩm định hoặc của người thụ hưởng khác
    expect(screen.queryByText('Kho lưu trữ dự phòng chưa phê duyệt')).not.toBeInTheDocument()
    expect(screen.queryByText('Tài sản của người thụ hưởng khác')).not.toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Lọc theo trạng thái tiếp nhận'), 'Confirmed')
    await waitFor(() => {
      expect(screen.queryByText('Danh mục Ví lạnh Bitcoin & Khóa khôi phục')).not.toBeInTheDocument()
    })
    expect(screen.getByText('Tài khoản Lưu trữ Gia phả & Ảnh Gia đình')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Lọc theo trạng thái tiếp nhận'), '')
    await user.type(screen.getByLabelText('Tìm kiếm tài sản được hưởng'), 'Cổ phần')
    await waitFor(() => {
      expect(screen.queryByText('Danh mục Ví lạnh Bitcoin & Khóa khôi phục')).not.toBeInTheDocument()
    })
    expect(screen.getByText('Hồ sơ Sở hữu Cổ phần & Tài khoản Chứng khoán')).toBeInTheDocument()
  })

  it('chặn xem chi tiết khi chưa xác thực OTP (BR-25), báo lỗi OTP sai và mở khóa xem bí mật + tài liệu khi OTP đúng', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await loginBeneficiary(user)

    await user.click(await screen.findByText('Hồ sơ Sở hữu Cổ phần & Tài khoản Chứng khoán'))
    const actionButtons = await screen.findAllByRole('button', { name: /Xác thực & mở khóa/i })
    await user.click(actionButtons[0])

    // Thử OTP sai trước
    const dialog = await completeStepUpOtp(user, '999999')
    expect(await within(dialog).findByText(/Mã xác nhận không đúng hoặc đã hết hạn/i)).toBeInTheDocument()

    // Nhập lại đúng OTP
    const otpInput = within(dialog).getByLabelText(/Mã xác thực OTP/i)
    await user.clear(otpInput)
    await user.type(otpInput, DEMO_OTP)
    await user.click(within(dialog).getByRole('button', { name: /Xác nhận OTP/i }))

    await waitFor(() => {
      expect(screen.getByTestId('location').textContent).toBe('/beneficiary/assets/GRT-2026-001')
    })

    // Giá trị bí mật bị che mặc định và chỉ hiện khi bấm "Hiện thông tin"
    expect(await screen.findByText('Mã PIN thiết bị phần cứng')).toBeInTheDocument()
    expect(screen.queryByText('849201')).not.toBeInTheDocument()

    const revealBtns = screen.getAllByRole('button', { name: /Hiện thông tin/i })
    await user.click(revealBtns[0])
    expect(await screen.findByText('849201')).toBeInTheDocument()

    // Mở xem trước tài liệu đính kèm
    const openDocBtns = screen.getAllByRole('button', { name: /Xem & tải tài liệu/i })
    await user.click(openDocBtns[0])
    const previewDialog = await screen.findByRole('dialog')
    expect(within(previewDialog).getByText(/BIÊN BẢN HƯỚNG DẪN TIẾP NHẬN TÀI SẢN SỐ/i)).toBeInTheDocument()
  })

  it('bảo vệ tuyến chi tiết theo BR-25 (chặn khi chưa OTP) và BR-24 (404 với tài sản không thuộc quyền)', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await loginBeneficiary(user)

    // Chuyển sang Tiến trình bàn giao và đi thẳng tới chi tiết khi chưa xác thực OTP
    await user.click(screen.getByRole('link', { name: /Tiến trình bàn giao/i }))
    await waitFor(() => {
      expect(screen.getByTestId('location').textContent).toBe('/beneficiary/status')
    })
    expect(await screen.findByText(/MÃ HỒ SƠ: HS-2026-003/i)).toBeInTheDocument()

    const openDetailLinks = await screen.findAllByRole('link', { name: /Mở chi tiết/i })
    await user.click(openDetailLinks[0])

    // Chưa có phiên OTP → hiển thị cổng khóa BR-25 ngay trên trang chi tiết
    expect(await screen.findByText('Cần xác thực OTP trước khi xem tài sản')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Xác thực OTP để mở khóa/i }))
    await completeStepUpOtp(user, DEMO_OTP)

    expect(await screen.findByText('Hướng dẫn tiếp nhận từ chủ sở hữu')).toBeInTheDocument()
  })

  it('chặn truy cập trực tiếp vào tài sản chưa mở khóa hoặc thuộc người khác (BR-24)', async () => {
    const user = userEvent.setup()
    renderApp('/beneficiary/assets/GRT-OTHER-999')
    // Sau khi đăng nhập tự động điều hướng về portal hoặc kiểm tra trực tiếp sau đăng nhập
    const form = await screen.findByRole('form', { name: 'Đăng nhập' })
    await user.type(within(form).getByLabelText('Email'), 'beneficiary@example.com')
    await user.type(within(form).getByLabelText('Mật khẩu'), DEMO_PASSWORD)
    await user.click(within(form).getByRole('button', { name: 'Đăng nhập' }))

    expect(await screen.findByText('Không tìm thấy tài sản bàn giao')).toBeInTheDocument()
  })

  it('cho phép xác nhận biên nhận và tự động chuyển hồ sơ sang Hoàn tất khi đủ các phần tài sản', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await loginBeneficiary(user)

    await user.click(screen.getByRole('link', { name: 'Biên nhận' }))
    await waitFor(() => {
      expect(screen.getByTestId('location').textContent).toBe('/beneficiary/receipts')
    })

    expect(await screen.findByText('BN-2026-014')).toBeInTheDocument()
    expect(screen.getByText('BN-2026-015')).toBeInTheDocument()

    // Xác nhận biên nhận thứ nhất (BN-2026-014) -> HS-2026-003 vẫn Đang bàn giao
    const confirmBtns = await screen.findAllByRole('button', { name: /Xác nhận nhận/i })
    await user.click(confirmBtns[0])

    let modal = await screen.findByRole('dialog')
    await user.type(
      within(modal).getByLabelText(/Ghi chú tiếp nhận/i),
      'Đã kiểm tra ví lạnh và lưu trữ cụm từ khôi phục an toàn.',
    )
    await user.click(within(modal).getByRole('button', { name: /Xác nhận đã nhận bàn giao/i }))

    expect(await screen.findByText(/Đã ghi nhận xác nhận cho biên nhận BN-2026-014/i)).toBeInTheDocument()

    // Xác nhận nốt biên nhận thứ hai (BN-2026-015) -> hồ sơ HS-2026-003 hoàn tất
    const remainingConfirmBtns = await screen.findAllByRole('button', { name: /Xác nhận nhận/i })
    await user.click(remainingConfirmBtns[0])
    modal = await screen.findByRole('dialog')
    await user.click(within(modal).getByRole('button', { name: /Xác nhận đã nhận bàn giao/i }))

    expect(
      await screen.findByText(/Tất cả tài sản thuộc hồ sơ HS-2026-003 đã hoàn tất bàn giao/i),
    ).toBeInTheDocument()

    // Mở lại chứng từ đã xác nhận để kiểm tra mã băm kiểm toán
    const viewProofBtns = await screen.findAllByRole('button', { name: /Xem chứng từ/i })
    await user.click(viewProofBtns[0])
    const proofModal = await screen.findByRole('dialog')
    expect(within(proofModal).getByText(/sha256:/i)).toBeInTheDocument()
  })
})
