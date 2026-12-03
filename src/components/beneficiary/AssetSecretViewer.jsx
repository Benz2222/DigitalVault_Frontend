import { useState } from 'react'
import { Check, Copy, Eye, EyeOff, KeyRound } from 'lucide-react'

/** Hiển thị danh sách thông tin bí mật được bàn giao kèm nút ẩn/hiện và sao chép an toàn. */
export default function AssetSecretViewer({ secrets = [] }) {
  const [revealedIds, setRevealedIds] = useState(() => new Set())
  const [copiedId, setCopiedId] = useState('')

  const toggleReveal = (id) => {
    setRevealedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleCopy = async (secret) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(secret.value || '')
      }
      setCopiedId(secret.id)
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === secret.id ? '' : cur))
      }, 2000)
    } catch {
      /* trình duyệt không hỗ trợ clipboard */
    }
  }

  if (!secrets.length) {
    return (
      <div className="av-empty py-4">
        <p className="mb-0" style={{ fontSize: 14, color: 'var(--av-text-faint)' }}>
          Tài sản này không có khóa hoặc cụm từ bí mật riêng; vui lòng xem hướng dẫn và tài liệu đính kèm.
        </p>
      </div>
    )
  }

  return (
    <div className="d-flex flex-column gap-3">
      {secrets.map((secret) => {
        const revealed = revealedIds.has(secret.id)
        const copied = copiedId === secret.id
        return (
          <div key={secret.id} className="av-secret-card">
            <div className="av-secret-head">
              <div className="d-flex align-items-center gap-2">
                <KeyRound size={16} style={{ color: 'var(--av-text)' }} aria-hidden="true" />
                <span className="fw-semibold" style={{ fontSize: 15, color: 'var(--av-text)' }}>
                  {secret.label}
                </span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  className="av-ghost-btn is-sm"
                  onClick={() => toggleReveal(secret.id)}
                >
                  {revealed ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                  <span>{revealed ? 'Ẩn thông tin' : 'Hiện thông tin'}</span>
                </button>
                <button
                  type="button"
                  className="av-ghost-btn is-sm"
                  onClick={() => handleCopy(secret)}
                >
                  {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                  <span>{copied ? 'Đã sao chép' : 'Sao chép'}</span>
                </button>
              </div>
            </div>

            <div className={`av-secret-value ${revealed ? '' : 'av-secret-masked'}`}>
              {revealed ? secret.value : '••••••••••••••••••••••••••••'}
            </div>

            {secret.hint && (
              <div style={{ fontSize: 13, color: 'var(--av-text-soft)' }}>
                Lưu ý: {secret.hint}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
