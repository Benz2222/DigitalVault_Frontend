import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../test/renderApp'
import { saveTokens } from '../utils/tokenStorage'

const PASSWORD = 'Owner@123456'

/** Mở hộp đăng nhập từ menu trên cùng (nếu chưa mở) và trả về form. */
async function openLogin(user) {
  const existing = screen.queryByRole('form', { name: 'Đăng nhập' })
  if (existing) return existing
  const banner = await screen.findByRole('banner')
  await user.click(within(banner).getByRole('button', { name: 'Đăng nhập' }))
  return screen.findByRole('form', { name: 'Đăng nhập' })
}

async function fillLogin(user, email, password) {
  const form = await openLogin(user)
  await user.type(within(form).getByLabelText('Email'), email)
  await user.type(within(form).getByLabelText('Mật khẩu'), password)
  await user.click(within(form).getByRole('button', { name: 'Đăng nhập' }))
}

const location = () => screen.getByTestId('location').textContent

describe('Đăng nhập', () => {
  it('login_EmptyFields_ShowsValidationWithoutCallingApi', async () => {
    const user = userEvent.setup()
    renderApp('/')
    const form = await openLogin(user)
    await user.click(within(form).getByRole('button', { name: 'Đăng nhập' }))
    expect(screen.getByText('Vui lòng nhập email.')).toBeInTheDocument()
    expect(screen.getByText('Vui lòng nhập mật khẩu.')).toBeInTheDocument()
  })

  it('login_WrongPassword_ShowsVietnameseError', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await fillLogin(user, 'executor@example.com', 'Sai@123456789')
    expect(await screen.findByRole('alert')).toHaveTextContent('Email hoặc mật khẩu không đúng.')
  })

  it('login_LockedAccount_ShowsLockedMessage', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await fillLogin(user, 'locked@example.com', PASSWORD)
    expect(await screen.findByRole('alert')).toHaveTextContent(/bị khóa/)
  })

  it('login_NoTwoFactor_GoesToRolePortal', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await fillLogin(user, 'executor@example.com', PASSWORD)
    await waitFor(() => expect(location()).toBe('/executor/orders'))
    expect(await screen.findByRole('heading', { name: 'Hồ sơ được giao' })).toBeInTheDocument()
  })

  it('login_TwoFactorWrongThenRightCode_EntersOwnerPortal', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await fillLogin(user, 'owner@example.com', PASSWORD)
    const dialog = await screen.findByRole('dialog')
    const codeInput = within(dialog).getByLabelText('Mã xác thực')
    await user.type(codeInput, '000000')
    await user.click(within(dialog).getByRole('button', { name: 'Xác nhận' }))
    expect(await within(dialog).findByText(/không đúng hoặc đã hết hạn/)).toBeInTheDocument()

    await user.clear(codeInput)
    await user.type(codeInput, '123456')
    await user.click(within(dialog).getByRole('button', { name: 'Xác nhận' }))
    await waitFor(() => expect(location()).toBe('/owner/assets'))
  })

  it('login_MultiRole_ShowsPortalSwitcherAndSwitches', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await fillLogin(user, 'multi@example.com', PASSWORD)
    await waitFor(() => expect(location()).toBe('/executor/orders'))
    await user.selectOptions(screen.getByLabelText('Bạn đang dùng với vai trò'), 'Owner')
    await waitFor(() => expect(location()).toBe('/owner/assets'))
  })

  it('logout_FromPortal_ReturnsToLanding', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await fillLogin(user, 'admin@example.com', PASSWORD)
    await waitFor(() => expect(location()).toBe('/admin/users'))
    await user.click(screen.getByRole('button', { name: 'Đăng xuất' }))
    await waitFor(() => expect(location()).toBe('/'))
    expect(window.sessionStorage.getItem('aeterna.session')).toBeNull()
  })

  it('logout_ThenLoginAgain_DoesNotReturnToPreviousSessionPage', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await fillLogin(user, 'multi@example.com', PASSWORD)
    await waitFor(() => expect(location()).toBe('/executor/orders'))
    await user.selectOptions(screen.getByLabelText('Bạn đang dùng với vai trò'), 'Owner')
    await waitFor(() => expect(location()).toBe('/owner/assets'))
    await user.click(screen.getByRole('button', { name: 'Đăng xuất' }))
    await waitFor(() => expect(location()).toBe('/'))

    await fillLogin(user, 'multi@example.com', PASSWORD)
    // Lỗi cũ: quay lại /owner/assets của phiên trước (do state.from còn sót).
    await waitFor(() => expect(location()).toBe('/executor/orders'))
  })
})

describe('Phân quyền & phiên', () => {
  it('protected_NotLoggedIn_RedirectsToLandingThenBackAfterLogin', async () => {
    const user = userEvent.setup()
    renderApp('/executor/history')
    await waitFor(() => expect(location()).toBe('/'))
    await fillLogin(user, 'executor@example.com', PASSWORD)
    await waitFor(() => expect(location()).toBe('/executor/history'))
  })

  it('protected_WrongRole_ShowsNoPermissionCard', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await fillLogin(user, 'executor@example.com', PASSWORD)
    await waitFor(() => expect(location()).toBe('/executor/orders'))
    // Mở thẳng cổng Admin bằng một lần render mới với cùng phiên.
    renderApp('/admin/users')
    expect(await screen.findByText('Bạn không có quyền truy cập khu vực này')).toBeInTheDocument()
  })

  it('session_InvalidStoredToken_ClearedAndBackToLanding', async () => {
    saveTokens({ userId: 1, roles: ['Owner'], accessToken: 'hong', refreshToken: 'hong' })
    renderApp('/owner/assets')
    await waitFor(() => expect(location()).toBe('/'))
    expect(window.sessionStorage.getItem('aeterna.session')).toBeNull()
  })

  it('unknownRoute_RedirectsToLanding', async () => {
    renderApp('/khong-ton-tai')
    await waitFor(() => expect(location()).toBe('/'))
  })
})

describe('Đăng ký', () => {
  async function openRegister(user) {
    renderApp('/')
    await openLogin(user)
    await user.click(await screen.findByRole('button', { name: 'Tạo tài khoản mới' }))
    return screen.findByRole('dialog')
  }

  it('register_InvalidInputs_ShowsFieldErrors', async () => {
    const user = userEvent.setup()
    const dialog = await openRegister(user)
    await user.type(within(dialog).getByLabelText(/^Mật khẩu/), 'ngan')
    await user.click(within(dialog).getByRole('button', { name: /Thông tin thêm/ }))
    await user.type(within(dialog).getByLabelText('Số CCCD'), '123')
    await user.click(within(dialog).getByRole('button', { name: 'Tiếp tục' }))
    expect(within(dialog).getByText('Vui lòng nhập họ tên.')).toBeInTheDocument()
    expect(within(dialog).getByText(/tối thiểu 12 ký tự/)).toBeInTheDocument()
    expect(within(dialog).getByText('CCCD phải gồm đúng 12 chữ số.')).toBeInTheDocument()
    expect(within(dialog).getByText('Bạn cần đồng ý với điều khoản sử dụng.')).toBeInTheDocument()
  })

  async function fillRegister(user, dialog, email) {
    await user.type(within(dialog).getByLabelText(/^Họ và tên/), 'Người Mới')
    await user.type(within(dialog).getByLabelText(/^Email/), email)
    await user.type(within(dialog).getByLabelText(/^Mật khẩu/), PASSWORD)
    await user.type(within(dialog).getByLabelText(/^Nhập lại mật khẩu/), PASSWORD)
    await user.click(within(dialog).getByRole('checkbox'))
    await user.click(within(dialog).getByRole('button', { name: 'Tiếp tục' }))
  }

  it('register_DuplicateEmail_Shows409Message', async () => {
    const user = userEvent.setup()
    const dialog = await openRegister(user)
    await fillRegister(user, dialog, 'owner@example.com')
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('Email này đã được sử dụng.')
  })

  it('register_ValidWithOtp_CreatesAccountThatCanLogin', async () => {
    const user = userEvent.setup()
    const dialog = await openRegister(user)
    await fillRegister(user, dialog, 'moi@example.com')
    await user.type(await within(dialog).findByLabelText('Mã xác nhận'), '123456')
    await user.click(within(dialog).getByRole('button', { name: 'Tạo tài khoản' }))
    expect(await screen.findByText(/Tạo tài khoản moi@example.com thành công/)).toBeInTheDocument()

    await fillLogin(user, 'moi@example.com', PASSWORD)
    await waitFor(() => expect(location()).toBe('/owner/assets'))
  })
})

describe('Quên mật khẩu', () => {
  it('forgot_ThreeSteps_NewPasswordWorks', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await openLogin(user)
    await user.click(await screen.findByRole('button', { name: 'Quên mật khẩu?' }))
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText('Email'), 'executor@example.com')
    await user.click(within(dialog).getByRole('button', { name: 'Gửi mã xác nhận' }))
    await user.type(await within(dialog).findByLabelText('Mã xác nhận'), '123456')
    await user.click(within(dialog).getByRole('button', { name: 'Tiếp tục' }))
    await user.type(await within(dialog).findByLabelText('Mật khẩu mới'), 'MoiMoi@123456')
    await user.type(within(dialog).getByLabelText('Nhập lại mật khẩu mới'), 'MoiMoi@123456')
    await user.click(within(dialog).getByRole('button', { name: 'Lưu mật khẩu mới' }))
    expect(await screen.findByText(/Đã đổi mật khẩu/)).toBeInTheDocument()

    await fillLogin(user, 'executor@example.com', 'MoiMoi@123456')
    await waitFor(() => expect(location()).toBe('/executor/orders'))
  })

  it('forgot_WrongOtp_ShowsError', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await openLogin(user)
    await user.click(await screen.findByRole('button', { name: 'Quên mật khẩu?' }))
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText('Email'), 'executor@example.com')
    await user.click(within(dialog).getByRole('button', { name: 'Gửi mã xác nhận' }))
    await user.type(await within(dialog).findByLabelText('Mã xác nhận'), '999999')
    await user.click(within(dialog).getByRole('button', { name: 'Tiếp tục' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(/không đúng hoặc đã hết hạn/)
  })
})
