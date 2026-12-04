import { useMemo, useState } from 'react'
import { Check, Copy, Eye, EyeOff, KeyRound } from 'lucide-react'

function normalizeSecretEntries(secret, secrets) {
  if (Array.isArray(secrets) && secrets.length > 0) {
    return secrets.map((s, idx) => ({
      id: s.id || `secret-${idx}`,
      label: s.label || `Thông tin #${idx + 1}`,
      value: String(s.value ?? ''),
      hint: s.hint || '',
    }))
  }
  if (secret && typeof secret === 'object' && !Array.isArray(secret)) {
    return Object.entries(secret).map(([key, val], idx) => ({
      id: `secret-key-${idx}`,
      label: key,
      value: val == null ? '' : typeof val === 'string' ? val : JSON.stringify(val),
      hint: '',
    }))
  }
  return []
}

/** Hiển thị danh sách thông tin giải mã (hỗ trợ cả object `secret` từ Swagger BE và mảng). */
export default function AssetSecretViewer({ secret = null, secrets = [] }) {
  const entries = useMemo(() => normalizeSecretEntries(secret, secrets), [secret, secrets])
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

  const handleCopy = async (item) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(item.value || '')
      }
      setCopiedId(item.id)
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === item.id ? '' : cur))
      }, 2000)
    } catch {
      /* trình duyệt không hỗ trợ clipboard */
    }
  }

  if (!entries.length) {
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
      {entries.map((item) => {
        const revealed = revealedIds.has(item.id)
        const copied = copiedId === item.id
        return (
          <div key={item.id} className="av-secret-card">
            <div className="av-secret-head">
              <div className="d-flex align-items-center gap-2">
                <KeyRound size={16} style={{ color: 'var(--av-text)' }} aria-hidden="true" />
                <span className="fw-semibold" style={{ fontSize: 15, color: 'var(--av-text)' }}>
                  {item.label}
                </span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  className="av-ghost-btn is-sm"
                  onClick={() => toggleReveal(item.id)}
                >
                  {revealed ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                  <span>{revealed ? 'Ẩn thông tin' : 'Hiện thông tin'}</span>
                </button>
                <button
                  type="button"
                  className="av-ghost-btn is-sm"
                  onClick={() => handleCopy(item)}
                >
                  {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                  <span>{copied ? 'Đã sao chép' : 'Sao chép'}</span>
                </button>
              </div>
            </div>

            <div className={`av-secret-value ${revealed ? '' : 'av-secret-masked'}`}>
              {revealed ? item.value : '••••••••••••••••••••••••••••'}
            </div>

            {item.hint && (
              <div style={{ fontSize: 13, color: 'var(--av-text-soft)' }}>
                Lưu ý: {item.hint}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
