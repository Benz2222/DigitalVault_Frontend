import StatusBadge from '../common/StatusBadge'
import { CATEGORY_LABELS } from '../../utils/owner/rules'

const BENEFICIARY_STATUS = {
  Active: { label: 'Đang hiệu lực', tone: 'info' },
  Pending: { label: 'Chờ bàn giao', tone: 'neutral' },
  Granted: { label: 'Đã mở quyền', tone: 'info' },
  Accessed: { label: 'Đã truy cập', tone: 'info' },
  Received: { label: 'Đã nhận', tone: 'success' },
  Completed: { label: 'Hoàn tất', tone: 'success' },
  Revoked: { label: 'Đã thu hồi', tone: 'neutral' },
}

/**
 * Tài sản trong hồ sơ và người thụ hưởng. Nhận HandoverAssetProgressDto[] (Executor: `beneficiaries`)
 * hoặc LegalAssetAllocationSummaryDto[] (Legal: `allocations`).
 */
export default function CaseAssetsPanel({ assets }) {
  return (
    <section className="av-panel" aria-labelledby="ex-assets-title">
      <h2 id="ex-assets-title" className="ex-panel-title">Tài sản & người thụ hưởng</h2>
      {assets.length === 0 ? (
        <p className="av-muted mb-0">Hồ sơ chưa có tài sản nào.</p>
      ) : assets.map((a) => (
        <article key={a.assetId} className="ex-asset" aria-label={a.assetName}>
          <div className="ex-asset-head">
            <div>
              <h3 className="ex-asset-name fs-6">{a.assetName}</h3>
              {a.description && <div className="av-muted fs-14">{a.description}</div>}
            </div>
            <span className="av-muted fs-14">{CATEGORY_LABELS[a.assetType] ?? a.assetType}</span>
          </div>
          {a.handoverInstructions && <p className="fs-14 mt-2 mb-0">Hướng dẫn: {a.handoverInstructions}</p>}
          <ul className="ex-benef">
            {(a.beneficiaries ?? a.allocations ?? []).map((b) => (
              <li key={b.assignmentId}>
                <span>{b.beneficiaryName} · <strong>{b.allocation}%</strong></span>
                <StatusBadge {...(BENEFICIARY_STATUS[b.status] ?? { label: b.status, tone: 'neutral' })} dot={false} />
              </li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  )
}
