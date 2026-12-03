import { formatDateTime } from '../../utils/formatters'

const STAGES = [
  { key: 'Activated', label: '1. Kích hoạt hồ sơ' },
  { key: 'PendingVerification', label: '2. Thẩm định pháp lý' },
  { key: 'Approved', label: '3. Phê duyệt mở khóa' },
  { key: 'InProgress', label: '4. Bàn giao & hoàn tất' },
]

function resolveStageIndex(handoverStatus) {
  if (handoverStatus === 'Completed') return 4
  if (handoverStatus === 'InProgress') return 3
  if (handoverStatus === 'Approved') return 2
  if (handoverStatus === 'PendingVerification') return 1
  return 0
}

/** Thanh 4 chặng tiến trình bàn giao và dòng thời gian sự kiện kiểm toán cho Người thụ hưởng. */
export default function InheritanceProgressTimeline({ handoverStatus, timeline = [] }) {
  const activeIdx = resolveStageIndex(handoverStatus)

  return (
    <div>
      <div className="av-stage-bar" aria-label="Các chặng tiến trình bàn giao">
        {STAGES.map((stage, idx) => {
          const isDone = handoverStatus === 'Completed' || idx < activeIdx
          const isCurrent = handoverStatus !== 'Completed' && idx === activeIdx
          return (
            <div
              key={stage.key}
              className={`av-stage-step ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`.trim()}
            >
              {stage.label}
            </div>
          )
        })}
      </div>

      {timeline.length > 0 && (
        <ul className="av-timeline mt-4">
          {timeline.map((item, idx) => {
            const isLast = idx === timeline.length - 1
            const isCompleted = handoverStatus === 'Completed'
            const stateClass = isCompleted || !isLast ? 'is-done' : 'is-current'
            return (
              <li key={`${item.stage}-${idx}`} className={`av-timeline-item ${stateClass}`}>
                <div className="av-timeline-rail" aria-hidden="true">
                  <span className="av-timeline-dot" />
                  <span className="av-timeline-line" />
                </div>
                <div className="av-timeline-body">
                  <div className="av-timeline-title">{item.title}</div>
                  <div className="av-timeline-time">
                    {formatDateTime(item.at)} {item.actor ? `• ${item.actor}` : ''}
                  </div>
                  {item.note && <div className="av-timeline-note">{item.note}</div>}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
