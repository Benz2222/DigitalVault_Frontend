import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Table } from 'react-bootstrap'
import { Plus, Users } from 'lucide-react'
import { useOwner } from '../../contexts/ownerContext'
import { useOwnerResource } from '../../hooks/owner/useOwnerResource'
import { ownerApi } from '../../callapi/ownerApi'
import { canEditAsset, canEditVault, parsePercentage, percentLabel } from '../../utils/owner/rules'
import OwnerAsyncState from '../../components/owner/OwnerAsyncState'
import OwnerDialog from '../../components/owner/OwnerDialog'
import TextField from '../../components/common/TextField'

export default function BeneficiariesPage() {
  const { vaultId, vault } = useOwner(), [params] = useSearchParams()
  const allocations = useOwnerResource('allocations', vaultId), assets = useOwnerResource('assetOptions', vaultId)
  const [edit, setEdit] = useState(null), [review, setReview] = useState(false), [remove, setRemove] = useState(null), [notice, setNotice] = useState('')
  const items = allocations.data?.items || []
  const activeAssets = assets.data?.items.filter(a => a.status === 'Active') || []
  const editableAllocation = item => canEditAsset(vault?.status, assets.data?.items.find(a => a.id === item.assetId)?.status)
  const assetName = id => assets.data?.items.find(a => a.id === id)?.name || id
  function open(record) { setNotice(''); setReview(false); setEdit(record ? { ...record, percentage: String(record.percentage) } : { email: '', percentage: '', assetId: params.get('assetId') || activeAssets[0]?.id || '', scope: 'asset' }) }
  async function save() {
    const points = parsePercentage(edit.percentage)
    if (!points) throw new Error('Tỷ lệ phải lớn hơn 0, không vượt 100% và có tối đa hai chữ số thập phân.')
    if (!edit.id && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(edit.email.trim())) throw new Error('Vui lòng nhập email hợp lệ của tài khoản đang hoạt động.')
    if (!edit.id && edit.scope !== 'vault' && !activeAssets.some(a => a.id === edit.assetId)) throw new Error('Vui lòng chọn tài sản đang hoạt động thuộc kho này.')
    if (!review) { setReview(true); return false }
    const input = { email: (edit.email || '').trim(), percentage: String(points / 100) }
    try {
      if (edit.id) await ownerApi.updateAllocation(vaultId, edit.id, { percentage: input.percentage, version: edit.version })
      else if (edit.scope === 'vault') await ownerApi.allocateVault(vaultId, input)
      else await ownerApi.allocate(vaultId, edit.assetId, input)
    } catch (err) {
      if (err.status === 409) allocations.reload()
      throw err
    }
    allocations.reload(); setNotice('Phân bổ đã được cập nhật theo phản hồi hệ thống.')
  }
  return <><header className="own-heading"><div><span className="own-eyebrow">NGƯỜI BẠN TIN TƯỞNG</span><h1>Người thụ hưởng</h1><p>Chọn tài khoản bằng email ngay khi phân bổ. Không tạo hoặc sửa hồ sơ người dùng khác.</p></div><button className="own-btn" disabled={!canEditVault(vault?.status) || !activeAssets.length} onClick={() => open()}><Plus size={16} />Thêm phân bổ</button></header>{notice && <p className="own-success" role="status">{notice}</p>}
    {!vaultId ? <div className="own-note">Tạo kho và tài sản trước khi thiết lập phân bổ.</div> : <OwnerAsyncState resource={allocations}><div className="own-columns"><section className="own-panel"><div className="own-section-title"><h2>Ma trận phân bổ</h2><span>{new Set(items.map(a => a.userId)).size} tài khoản</span></div>{!items.length ? <div className="own-state own-allocation-empty"><Users /><h2>Chưa có phân bổ</h2><p>Thêm email tài khoản đang hoạt động và tỷ lệ cho tài sản.</p></div> : <div className="own-table-wrap" tabIndex={0} role="region" aria-label="Ma trận phân bổ"><Table><caption className="visually-hidden">Các phân bổ còn hiệu lực trong kho</caption><thead><tr><th>Tài sản</th><th>Người được phân bổ</th><th>Tỷ lệ</th><th>Thao tác</th></tr></thead><tbody>{items.map(item => <tr key={item.id}><td>{assetName(item.assetId)}</td><td><strong>{item.fullName}</strong><small className="own-muted d-block">{item.email ? item.email.replace(/^(.).+(@.*)$/, '$1••••$2') : 'Chưa nhận email'}</small></td><td className="own-mono">{percentLabel(item.points)}</td><td><div className="own-inline-actions"><button className="own-text-link" disabled={!editableAllocation(item)} onClick={() => open(item)}>Sửa tỷ lệ</button><button className="own-text-link danger" disabled={!editableAllocation(item)} onClick={() => setRemove(item)}>Thu hồi</button></div></td></tr>)}</tbody></Table></div>}</section><aside className="own-panel own-pad"><h2>Điều kiện kích hoạt</h2><p>Mỗi tài sản đang hoạt động cần được phân bổ đủ 100%. Người nhận phải có tài khoản đang hoạt động và không phải chính bạn.</p><div className="own-mini-list">{assets.data?.items.map(asset => { const points = items.filter(a => a.assetId === asset.id).reduce((sum, a) => sum + a.points, 0); return <div key={asset.id}><span>{asset.name}</span><strong>{percentLabel(points)}</strong></div> })}</div><Link className="own-text-link" to={`/owner/assets/vaults/${vaultId}`}>Xem điều kiện kích hoạt kho →</Link><div className="own-note">Phân bổ không cấp quyền đọc hoặc tải tài sản. Hệ thống kiểm tra lại quyền và trạng thái ở từng thao tác.</div></aside></div></OwnerAsyncState>}
    {edit && <OwnerDialog title={review ? 'Rà soát phân bổ' : edit.id ? 'Thay đổi tỷ lệ' : 'Thêm phân bổ theo email'} confirmLabel={review ? 'Xác nhận phân bổ' : 'Rà soát'} onClose={() => setEdit(null)} onConfirm={save}>{review ? <><dl className="own-details"><div><dt>Người nhận</dt><dd>{edit.email || edit.fullName || 'Chưa nhận email'}</dd></div><div><dt>Phạm vi</dt><dd>{edit.scope === 'vault' ? 'Mọi tài sản đang hoạt động trong kho' : assetName(edit.assetId)}</dd></div><div><dt>Tỷ lệ</dt><dd>{percentLabel(parsePercentage(edit.percentage))}</dd></div></dl>{edit.scope === 'vault' && <><h3>Tài sản bị ảnh hưởng ({activeAssets.length})</h3><ul>{activeAssets.map(asset => <li key={asset.id}>{asset.name}</li>)}</ul></>}<div className="own-note">Hệ thống kiểm tra tổng tỷ lệ và tài khoản. Nếu dữ liệu đã thay đổi, bạn cần tải lại trước khi lưu.</div></> : <>{!edit.id && <label className="own-field">Phạm vi<select aria-label="Phạm vi" value={edit.scope} onChange={e => setEdit({ ...edit, scope: e.target.value })}><option value="asset">Một tài sản</option><option value="vault">Cả kho · tài sản đang hoạt động</option></select></label>}{edit.scope !== 'vault' && <label className="own-field">Tài sản<select aria-label="Tài sản" value={edit.assetId} disabled={Boolean(edit.id)} onChange={e => setEdit({ ...edit, assetId: e.target.value })}>{!activeAssets.some(a => a.id === edit.assetId) && <option value={edit.assetId}>Tài sản chưa xác định</option>}{activeAssets.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></label>}<TextField label="Email người thụ hưởng" value={edit.email || ''} type="email" readOnly={Boolean(edit.id)} onChange={e => setEdit({ ...edit, email: e.target.value })} /><TextField label="Tỷ lệ (%)" value={edit.percentage} inputMode="decimal" onChange={e => setEdit({ ...edit, percentage: e.target.value })} /><p className="own-muted">Không có bước tạo hoặc gửi lời mời. Hệ thống xác minh tài khoản đã đăng ký và đang hoạt động.</p></>}</OwnerDialog>}
    {remove && <OwnerDialog title="Thu hồi phân bổ?" confirmLabel="Xác nhận thu hồi" onClose={() => setRemove(null)} onConfirm={async () => { await ownerApi.revokeAllocation(vaultId, remove.id); allocations.reload(); setNotice('Đã thu hồi phân bổ theo phản hồi hệ thống.') }}><p>Thu hồi {percentLabel(remove.points)} của {remove.fullName} trên tài sản {assetName(remove.assetId)}. Việc này không xóa tài khoản người nhận.</p></OwnerDialog>}
  </>
}
