import { useState } from 'react'

export default function OwnerAccessDateFilter({ applied, onApply }) {
  const [range, setRange] = useState({ from: applied.from?.slice(0, 10) || '', to: applied.to?.slice(0, 10) || '' })
  const [error, setError] = useState('')
  function apply(event) {
    event.preventDefault()
    if (range.from && range.to && range.from > range.to) { setError('Ngày bắt đầu không được sau ngày kết thúc.'); return }
    setError('')
    onApply({ ...(range.from ? { from: range.from + 'T00:00:00+07:00' } : {}), ...(range.to ? { to: range.to + 'T23:59:59.9999999+07:00' } : {}) })
  }
  return <><form className="own-toolbar" onSubmit={apply} aria-label="Lọc ngày truy cập kho">
    <label className="own-field">Từ ngày (UTC+7)<input aria-label="Từ ngày (UTC+7)" type="date" value={range.from} onChange={e => setRange({ ...range, from: e.target.value })} /></label>
    <label className="own-field">Đến ngày (UTC+7)<input aria-label="Đến ngày (UTC+7)" type="date" value={range.to} onChange={e => setRange({ ...range, to: e.target.value })} /></label>
    <button className="own-btn secondary" type="submit">Áp dụng ngày</button>
    <button className="own-btn secondary" type="button" onClick={() => { setRange({ from: '', to: '' }); setError(''); onApply({}) }}>Xóa bộ lọc ngày</button>
  </form>{error && <p role="alert" className="own-error">{error}</p>}</>
}
