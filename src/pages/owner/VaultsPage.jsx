import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Archive, Plus, Check, CircleAlert } from 'lucide-react'
import { useOwner } from '../../contexts/ownerContext'
import { useOwnerResource } from '../../hooks/owner/useOwnerResource'
import { ownerApi, ownerCapabilities } from '../../callapi/ownerApi'
import { canEditVault } from '../../utils/owner/rules'
import TextField from '../../components/common/TextField'
import OwnerDialog from '../../components/owner/OwnerDialog'
import OwnerAsyncState from '../../components/owner/OwnerAsyncState'
import { ownerStatusLabel } from './labels'

export default function VaultsPage() {
  const { vaults, reloadVaults } = useOwner(), navigate = useNavigate()
  const [form, setForm] = useState(null)
  return <><header className="own-heading"><div><span className="own-eyebrow">KHÔNG GIAN DI SẢN</span><h1>Các kho lưu trữ</h1><p>Mỗi kho là một nhóm tài sản và kế hoạch bàn giao riêng.</p></div><button className="own-btn" onClick={() => setForm({ name: '', description: '' })}><Plus size={17} />Tạo kho</button></header><div className="own-vault-grid">{vaults.data?.items.map(vault => <section className="own-panel own-pad" key={vault.id}><div className="own-card-top"><Archive size={24} /><span className="own-status">{ownerStatusLabel(vault.status)}</span></div><h2>{vault.name}</h2><p>{vault.description || 'Chưa có mô tả.'}</p><div className="own-form-actions"><Link className="own-text-link" to={`/owner/assets?vaultId=${vault.id}`}>Mở tài sản →</Link><Link className="own-text-link" to={`/owner/assets/vaults/${vault.id}`}>Chi tiết kho</Link></div></section>)}</div>{!vaults.data?.items.length && <div className="own-note">Bạn chưa có kho. Tạo kho đầu tiên để bắt đầu chuẩn bị tài sản.</div>}{form && <OwnerDialog title="Tạo kho lưu trữ" confirmLabel="Tạo kho" onClose={() => setForm(null)} onConfirm={async () => { const vault = await ownerApi.createVault(form); reloadVaults(); navigate(`/owner/assets/vaults/${vault.id}`) }}><TextField label="Tên kho" value={form.name} maxLength={100} onChange={e => setForm({ ...form, name: e.target.value })} /><label className="own-field">Mô tả<textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label></OwnerDialog>}</>
}

export function VaultDetailsPage() {
  const { vaultId } = useParams(), { reloadVaults } = useOwner(), navigate = useNavigate()
  const vault = useOwnerResource('vault', vaultId), readiness = useOwnerResource('readiness', ownerCapabilities.readiness ? vaultId : null)
  const [modal, setModal] = useState(null), [form, setForm] = useState(null), [notice, setNotice] = useState('')
  async function confirm() {
    if (modal === 'activate') { await ownerApi.activateVault(vaultId); setNotice('Kho đã được kích hoạt theo phản hồi hệ thống.') }
    if (modal === 'delete') { await ownerApi.removeVault(vaultId); reloadVaults(); navigate('/owner/assets/vaults'); return }
    if (modal === 'edit') await ownerApi.updateVault(vaultId, form)
    vault.reload(); readiness.reload(); reloadVaults()
  }
  return <OwnerAsyncState resource={vault}><header className="own-heading"><div><span className="own-eyebrow">CHI TIẾT KHO</span><h1>{vault.data?.name}</h1><p>{vault.data?.description}</p></div><Link className="own-btn secondary" to={`/owner/assets?vaultId=${vaultId}`}>Mở tài sản</Link></header>{notice && <p className="own-success" role="status">{notice}</p>}<div className="own-columns"><section className="own-panel own-pad"><h2>Điều kiện trước kích hoạt</h2>{ownerCapabilities.readiness ? <OwnerAsyncState resource={readiness}><ul className="own-checklist">{readiness.data?.checks.map(check => <li key={check.label}>{check.passed ? <Check className="own-green" /> : <CircleAlert className="own-amber" />}<span>{check.label}</span><strong>{check.passed ? 'Đã đạt' : 'Cần hoàn thiện'}</strong></li>)}</ul></OwnerAsyncState> : <p className="own-note">Kiểm tra điều kiện và thao tác kích hoạt chưa được hỗ trợ trong chế độ hiện tại. Trạng thái kho được lấy trực tiếp từ hệ thống.</p>}{ownerCapabilities.readiness && <div className="own-note">Nếu chưa có người thi hành, hệ thống lựa chọn ứng viên đủ điều kiện trước khi kích hoạt.</div>}<button className="own-btn" disabled={!ownerCapabilities.readiness || vault.data?.status !== 'Draft' || !readiness.data?.ready} onClick={() => setModal('activate')}>Kích hoạt kho</button>{ownerCapabilities.readiness && !readiness.data?.ready && <p className="own-muted">Hoàn thiện các điều kiện trước khi kích hoạt.</p>}</section><aside className="own-stack"><section className="own-panel own-pad"><h2>Thông tin và quyền</h2><p>Trạng thái: <strong>{ownerStatusLabel(vault.data?.status)}</strong></p><button className="own-btn secondary" disabled={!canEditVault(vault.data?.status)} onClick={() => { setForm({ ...vault.data }); setModal('edit') }}>Sửa thông tin kho</button><button className="own-btn danger" disabled={!canEditVault(vault.data?.status)} onClick={() => setModal('delete')}>Gỡ kho</button><p className="own-muted">Chỉ thay đổi kho đang ở bản nháp hoặc hoạt động. Không thể gỡ kho có hồ sơ bàn giao đang mở.</p></section></aside></div>{modal && <OwnerDialog title={modal === 'activate' ? 'Kích hoạt kho lưu trữ?' : modal === 'delete' ? 'Gỡ kho lưu trữ?' : 'Cập nhật kho'} onClose={() => setModal(null)} onConfirm={confirm}>{modal === 'edit' ? <><TextField label="Tên kho" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /><label className="own-field">Mô tả<textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label></> : <p>{modal === 'activate' ? 'Hệ thống sẽ kiểm tra lại phân bổ, tài khoản và người thi hành. Chỉ thành công khi máy chủ chấp nhận.' : 'Kho sẽ được gỡ khỏi danh sách, không xóa vĩnh viễn. Kho có hồ sơ bàn giao đang mở sẽ được giữ lại.'}</p>}</OwnerDialog>}</OwnerAsyncState>
}
