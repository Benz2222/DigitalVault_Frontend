import { DEMO_PASSWORD } from '../../mocks/db'
import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderApp } from '../../test/renderApp'
import * as auth from '../../callapi/authApi'
import { saveTokens } from '../../utils/tokenStorage'
import { resetOwnerDb } from '../../mocks/ownerDb'
import { ownerApi } from '../../callapi/ownerApi'
import { http, HttpResponse } from 'msw'
import { server } from '../../mocks/server'

beforeEach(async () => {
  resetOwnerDb()
  const { tokens } = await auth.login('multi@example.com', DEMO_PASSWORD)
  saveTokens(tokens)
})
afterEach(() => vi.restoreAllMocks())

it('keeps executor search mounted and focused while typing a complete name', async () => {
  const user = userEvent.setup(); renderApp('/owner/executor')
  const input = await screen.findByLabelText('Tìm người thi hành')
  await user.type(input, 'Nguyễn Thiện')
  expect(input).toHaveValue('Nguyễn Thiện')
  expect(input).toHaveFocus()
})

async function clickReady(user, name) {
  const button = await screen.findByRole('button', { name, exact: true })
  await waitFor(() => expect(button).toBeEnabled())
  await user.click(button)
}
describe('Owner user journeys', () => {
  it('creates one asset when the save button is double-clicked', async () => {
    const original = ownerApi.createAsset
    const create = vi.spyOn(ownerApi, 'createAsset').mockImplementation(async (...args) => {
      await new Promise(resolve => setTimeout(resolve, 100))
      return original(...args)
    })
    const user = userEvent.setup(); renderApp('/owner/assets')
    await clickReady(user, 'Thêm tài sản')
    await user.click(screen.getByRole('button', { name: 'Tiếp tục', exact: true }))
    await user.type(screen.getByLabelText('Tên tài sản'), 'Hồ sơ không trùng')
    await user.click(screen.getByRole('button', { name: 'Tiếp tục', exact: true }))
    await user.dblClick(screen.getByRole('button', { name: 'Lưu hồ sơ', exact: true }))
    expect(await screen.findByRole('heading', { name: 'Hồ sơ không trùng', exact: true })).toBeInTheDocument()
    expect(create).toHaveBeenCalledTimes(1)
  })
  it('refreshes the allocation matrix after a conflict and keeps input without claiming success', async () => {
    let reads = 0
    server.use(http.get('*/api/v1/vaults/:vaultId/allocations', () => { reads += 1; return HttpResponse.json({ items: [] }) }))
    server.use(http.post('*/api/v1/vaults/:vaultId/assets/:assetId/allocations', () => HttpResponse.json({ message: 'Concurrent allocation conflict' }, { status: 409 })))
    const user = userEvent.setup(); renderApp('/owner/beneficiaries')
    await clickReady(user, 'Thêm phân bổ')
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText('Email người thụ hưởng'), 'beneficiary@example.com')
    await user.type(within(dialog).getByLabelText('Tỷ lệ (%)'), '60')
    await user.click(within(dialog).getByRole('button', { name: 'Rà soát', exact: true }))
    await user.click(within(dialog).getByRole('button', { name: 'Xác nhận phân bổ', exact: true }))
    expect(await within(dialog).findByRole('alert')).toBeInTheDocument()
    await waitFor(() => expect(reads).toBeGreaterThan(1))
    expect(screen.queryByText('Phân bổ đã được cập nhật theo phản hồi hệ thống.')).not.toBeInTheDocument()
  })
  it('cancels asset removal without a mutation and never requests the disabled secret', async () => {
    let mutations = 0, secrets = 0
    server.use(http.delete('*/api/v1/vaults/:vaultId/assets/:assetId', () => { mutations += 1; return new HttpResponse(null, { status: 204 }) }))
    server.use(http.get('*/api/v1/vaults/:vaultId/assets/:assetId/secret', () => { secrets += 1; return HttpResponse.json({ secret: 'mock-secret-fixture' }) }))
    const user = userEvent.setup(); renderApp('/owner/assets/vaults/10000000-0000-4000-8000-000000000006/assets/20000000-0000-4000-8000-000000000006')
    await clickReady(user, 'Gỡ hồ sơ tài sản')
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Hủy', exact: true }))
    await user.click(screen.getByRole('button', { name: 'Xem thông tin bí mật', exact: true }))
    expect(mutations).toBe(0); expect(secrets).toBe(0)
    expect(screen.queryByText('mock-secret-fixture')).not.toBeInTheDocument()
  })
  it('clears the previous asset context when switching vaults on the documents tab', async () => {
    const created = await ownerApi.createVault({ name: 'Kho tài liệu khác', description: '' })
    const asset = await ownerApi.createAsset(created.id, { name: 'Tài liệu kho mới', category: 'Document' })
    const user = userEvent.setup()
    renderApp('/owner/assets?tab=documents&assetId=20000000-0000-4000-8000-000000000006&page=7')
    await user.selectOptions(await screen.findByLabelText('Kho đang quản lý'), created.id)
    const selector = await screen.findByRole('combobox', { name: 'Tài sản', exact: true })
    await waitFor(() => expect(selector).toHaveValue(asset.id))
    expect(await screen.findByText('Chưa có tài liệu liên quan')).toBeInTheDocument()
  })
  it('keeps the chosen vault when navigating between Owner sections', async () => {
    const created = await ownerApi.createVault({ name: 'Kho thứ hai', description: '' })
    const user = userEvent.setup(); renderApp('/owner/assets')
    const selector = await screen.findByLabelText('Kho đang quản lý')
    await user.selectOptions(selector, created.id)
    await user.click(screen.getByRole('link', { name: 'Người thi hành', exact: true }))
    await screen.findByRole('heading', { name: 'Người thi hành', exact: true })
    expect(screen.getByLabelText('Kho đang quản lý')).toHaveValue(created.id)
  })
  it('validates asset wizard, saves metadata, shows detail and blocks secret reveal', async () => {
    const user = userEvent.setup(); renderApp('/owner/assets')
    await clickReady(user, 'Thêm tài sản')
    await user.click(screen.getByRole('button', { name: 'Tiếp tục', exact: true }))
    await user.click(screen.getByRole('button', { name: 'Tiếp tục', exact: true }))
    expect(screen.getByText('Vui lòng nhập tên tài sản.')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Tên tài sản'), 'Hồ sơ kiểm thử')
    await user.click(screen.getByRole('button', { name: 'Tiếp tục', exact: true }))
    await user.click(screen.getByRole('button', { name: 'Lưu hồ sơ', exact: true }))
    expect(await screen.findByRole('heading', { name: 'Hồ sơ kiểm thử', exact: true })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Xem thông tin bí mật', exact: true })).toBeDisabled()
    expect(window.localStorage.getItem('aeterna.owner.db')).toBeNull()
  })
  it('adds an allocation by registered email and updates totals after confirmation', async () => {
    const user = userEvent.setup(); renderApp('/owner/beneficiaries')
    await clickReady(user, 'Thêm phân bổ')
    const dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText('Email người thụ hưởng'), 'beneficiary@example.com')
    await user.type(within(dialog).getByLabelText('Tỷ lệ (%)'), '100')
    await user.click(within(dialog).getByRole('button', { name: 'Rà soát', exact: true }))
    await user.click(within(dialog).getByRole('button', { name: 'Xác nhận phân bổ', exact: true }))
    expect(await screen.findByText('Phạm Thụ Hưởng')).toBeInTheDocument()
    expect(screen.getAllByText('100%').length).toBeGreaterThan(0)
  })
  it('renders server life state and refreshes after confirmation without client transitions', async () => {
    const user = userEvent.setup(); renderApp('/owner/proof-of-life')
    const button = await screen.findByRole('button', { name: 'Tôi vẫn đang hoạt động', exact: true })
    await user.click(button)
    await user.click(within(await screen.findByRole('dialog')).getByRole('button', { name: 'Gửi xác nhận', exact: true }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByText('Đã ghi nhận xác nhận hoạt động.')).toBeInTheDocument()
    expect(screen.queryByText('Đã qua đời')).not.toBeInTheDocument()
  })
})
