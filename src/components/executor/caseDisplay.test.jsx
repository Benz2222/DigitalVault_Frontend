import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { assignmentStatusMeta, receiptProgress } from '../../utils/handoverStatus'
import CaseAssetsPanel from './CaseAssetsPanel'
import CaseTimeline from './CaseTimeline'

// Dữ liệu lấy theo đúng hình dạng BE thật trả (HC-2026-AC05F6, thử ngày 04/12/2026).
const at = '2026-12-04T08:48:36.019406Z'
const BE_TIMELINE = [
  { historyId: 1, fromStatus: null, toStatus: 'Draft', action: 'OpenCollectingEvidence', actorRole: 'Executor', actorName: 'Executor Mot', reason: null, occurredAt: '2026-12-04T08:48:20Z' },
  { historyId: 2, fromStatus: 'Draft', toStatus: 'Pending_Legal', action: 'SubmitForLegalReview', actorRole: 'Executor', actorName: 'Executor Mot', reason: null, occurredAt: '2026-12-04T08:48:28Z' },
  { historyId: 3, fromStatus: 'Pending_Legal', toStatus: 'Approved', action: 'VerifierApprove', actorRole: 'LegalVerifier', actorName: 'Legal Verifier Hai', reason: null, occurredAt: at },
  { historyId: 4, fromStatus: 'Approved', toStatus: 'In_Progress', action: 'ReleaseGrants', actorRole: 'System', actorName: null, reason: null, occurredAt: at },
  { historyId: 5, fromStatus: 'In_Progress', toStatus: 'Completed', action: 'CompleteHandover', actorRole: 'Beneficiary', actorName: 'Beneficiary Test', reason: null, occurredAt: '2026-12-04T08:52:00Z' },
]

describe('Hiển thị dữ liệu BE thật', () => {
  it('timeline_RealBackendActions_VietnameseLabelsAndTieBreakByHistoryId', () => {
    render(<CaseTimeline entries={BE_TIMELINE} />)
    const items = within(screen.getByRole('list')).getAllByRole('listitem').map((li) => li.querySelector('.ex-timeline-title').textContent)
    expect(items).toEqual([
      'Hoàn tất bàn giao → Hoàn tất',
      // Cùng thời điểm: mở bàn giao (historyId 4) xảy ra SAU duyệt pháp lý (3) → đứng trên.
      'Mở quyền bàn giao cho người thụ hưởng → Đang bàn giao',
      'Duyệt pháp lý → Đã duyệt pháp lý',
      'Gửi thẩm định → Chờ thẩm định',
      'Mở hồ sơ, thu thập giấy tờ',
    ])
  })

  it('assets_RealBackendAssetType_VietnameseLabel', () => {
    render(<CaseAssetsPanel assets={[{
      assetId: 1, assetName: 'Vi BTC test', assetType: 'Cryptocurrency', description: null, status: 'Active',
      beneficiaries: [{ assignmentId: 1, beneficiaryId: 9, beneficiaryName: 'Beneficiary Test', allocation: 100, status: 'Received' }],
    }]}
    />)
    expect(screen.getByText('Ví tài sản số')).toBeInTheDocument()
    expect(screen.queryByText('Cryptocurrency')).not.toBeInTheDocument()
    expect(screen.getByText('Đã nhận')).toBeInTheDocument()
  })

  it('assignment_CompletedStatus_HasLabel', () => {
    expect(assignmentStatusMeta('Completed')).toEqual({ label: 'Đã hoàn tất bàn giao', tone: 'success' })
  })

  it('receiptProgress_CountsReceivedAcrossAssets', () => {
    const assets = [
      { beneficiaries: [{ status: 'Received' }, { status: 'Granted' }] },
      { allocations: [{ status: 'Completed' }] },
      { beneficiaries: [] },
    ]
    expect(receiptProgress(assets)).toEqual({ received: 2, total: 3 })
    expect(receiptProgress(undefined)).toEqual({ received: 0, total: 0 })
  })
})
