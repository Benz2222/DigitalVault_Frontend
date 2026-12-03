import { DEMO_PASSWORD } from '../../mocks/db'
import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../test/renderApp'
import * as auth from '../../callapi/authApi'
import { ownerApi } from '../../callapi/ownerApi'
import { saveTokens } from '../../utils/tokenStorage'
import { resetOwnerDb } from '../../mocks/ownerDb'

beforeEach(async () => {
  resetOwnerDb()
  const { tokens } = await auth.login('multi@example.com', DEMO_PASSWORD)
  saveTokens(tokens)
})
afterEach(() => vi.restoreAllMocks())

describe('Owner document upload lifecycle', () => {
  it('shows sent-byte progress, aborts an in-flight request and permits a deliberate retry', async () => {
    let options, rejectUpload
    const upload = vi.spyOn(ownerApi, 'upload').mockImplementation((_v, _a, _f, _t, config) => {
      options = config
      return new Promise((_resolve, reject) => { rejectUpload = reject })
    })
    const user = userEvent.setup(); renderApp('/owner/assets?tab=documents')
    await user.upload(await screen.findByLabelText('Chọn tài liệu'), new File(['test'], 'synthetic.txt', { type: 'text/plain' }))
    const dialog = await screen.findByRole('dialog')
    await user.click(within(dialog).getByRole('button', { name: 'Tải lên', exact: true }))
    expect(await screen.findByRole('progressbar', { name: 'Tiến độ gửi tài liệu' })).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Đóng', exact: true })).toBeDisabled()
    act(() => options.onUploadProgress({ loaded: 1, total: 4, lengthComputable: true }))
    expect(screen.getByRole('progressbar', { name: 'Tiến độ gửi tài liệu' })).toHaveAttribute('value', '25')
    await user.click(within(dialog).getByRole('button', { name: 'Dừng gửi', exact: true }))
    expect(options.signal.aborted).toBe(true)
    await act(async () => { rejectUpload(new Error('Request cancelled')) })
    expect(await screen.findByText('Đã dừng yêu cầu. Kiểm tra danh sách trước khi thử lại.')).toBeInTheDocument()
    expect(screen.queryByText('Tài liệu đã được hệ thống ghi nhận.')).not.toBeInTheDocument()
    upload.mockResolvedValueOnce({ id: 'uploaded' })
    await user.click(within(dialog).getByRole('button', { name: 'Tải lên', exact: true }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(upload).toHaveBeenCalledTimes(2)
    expect(await screen.findByText('Tài liệu đã được hệ thống ghi nhận.')).toBeInTheDocument()
  })
})
