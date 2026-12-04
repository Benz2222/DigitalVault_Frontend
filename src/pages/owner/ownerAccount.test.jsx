import { beforeEach, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DEMO_PASSWORD, DEMO_RECOVERY_CODE } from '../../mocks/db'
import * as auth from '../../callapi/authApi'
import { getSession, saveTokens } from '../../utils/tokenStorage'
import { resetOwnerDb } from '../../mocks/ownerDb'
import { persist } from '../../mocks/db'
import { renderApp } from '../../test/renderApp'

beforeEach(async () => { resetOwnerDb(); const { tokens } = await auth.login('multi@example.com', DEMO_PASSWORD); saveTokens(tokens) })
it('edits only the current profile and updates the shared account display', async () => {
  const user = userEvent.setup(); renderApp('/owner/security')
  await user.click(await screen.findByRole('button', { name: 'Sửa thông tin', exact: true }))
  const dialog = await screen.findByRole('dialog')
  await user.clear(within(dialog).getByLabelText('Họ tên'))
  await user.type(within(dialog).getByLabelText('Họ tên'), 'Synthetic Owner')
  await user.click(within(dialog).getByRole('button', { name: 'Lưu thay đổi', exact: true }))
  expect((await screen.findAllByText('Synthetic Owner', { exact: true })).length).toBeGreaterThan(0)
})
it('changes a password with token replacement and displays one-time recovery codes for email 2FA', async () => {
  const user = userEvent.setup(); renderApp('/owner/security')
  await user.click(await screen.findByRole('button', { name: 'Đổi mật khẩu', exact: true }))
  let dialog = await screen.findByRole('dialog')
  await user.type(within(dialog).getByLabelText('Mật khẩu hiện tại'), DEMO_PASSWORD)
  await user.type(within(dialog).getByLabelText('Mật khẩu mới'), 'Synthetic-password-456')
  const previous = getSession().accessToken
  await user.click(within(dialog).getByRole('button', { name: 'Lưu thay đổi', exact: true }))
  await screen.findByText('Đã cập nhật theo phản hồi hệ thống.', { exact: true })
  expect(getSession().accessToken).not.toBe(previous)
  persist()
  expect(JSON.stringify({ ...localStorage })).not.toContain('Synthetic-password-456')
  await user.click(screen.getByRole('button', { name: 'Quản lý 2FA', exact: true }))
  dialog = await screen.findByRole('dialog')
  await user.click(within(dialog).getByRole('button', { name: 'Gửi mã qua email', exact: true }))
  await user.type(within(dialog).getByLabelText('Mã xác thực'), '123456')
  await user.click(within(dialog).getByRole('button', { name: 'Lưu thay đổi', exact: true }))
  expect(await screen.findByText('Mã khôi phục — chỉ hiển thị lần này', { exact: true })).toBeInTheDocument()
  expect(JSON.stringify({ ...localStorage, ...sessionStorage })).not.toContain(DEMO_RECOVERY_CODE)
})
