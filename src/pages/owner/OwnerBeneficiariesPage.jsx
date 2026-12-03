import { useEffect, useMemo, useState } from 'react'
import { Plus, RotateCcw, Search, Trash2, UserCheck, UserMinus, Users, X } from 'lucide-react'
import {
  allocateAsset,
  allocateVault,
  getOwnerVaults,
  getVaultAssets,
  getVaultBeneficiaries,
  removeVaultBeneficiary,
  revokeAllocation,
} from '../../callapi/ownerBeneficiaryApi'
import Alert from '../../components/common/Alert'
import AvModal from '../../components/common/AvModal'
import ConfirmModal from '../../components/common/ConfirmModal'
import DataTable from '../../components/common/DataTable'
import PageHeader from '../../components/common/PageHeader'
import StatusBadge from '../../components/common/StatusBadge'
import TextField from '../../components/common/TextField'
import { useAuth } from '../../hooks/useAuth'
import { translateApiError } from '../../utils/apiErrors'
import { formatDateTime } from '../../utils/formatters'
import { validateEmail } from '../../utils/validators'

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export default function OwnerBeneficiariesPage() {
  const { user } = useAuth()

  const [vaults, setVaults] = useState([])
  const [selectedVaultId, setSelectedVaultId] = useState('')
  const [vaultsLoading, setVaultsLoading] = useState(true)
  const [vaultsError, setVaultsError] = useState('')
  const [vaultReloadTick, setVaultReloadTick] = useState(0)

  const [assets, setAssets] = useState([])
  const [beneficiaries, setBeneficiaries] = useState([])
  const [revokedHistory, setRevokedHistory] = useState([])
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState('')
  const [detailReloadTick, setDetailReloadTick] = useState(0)

  // Bộ lọc giao diện
  const [activeTab, setActiveTab] = useState('assets')
  const [completionFilter, setCompletionFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [successNotice, setSuccessNotice] = useState('')

  // Modal phân bổ
  const [showAllocModal, setShowAllocModal] = useState(false)
  const [allocScope, setAllocScope] = useState('asset')
  const [allocAssetId, setAllocAssetId] = useState('')
  const [allocEmail, setAllocEmail] = useState('')
  const [allocPercentage, setAllocPercentage] = useState('')
  const [allocNote, setAllocNote] = useState('')
  const [allocFieldErrors, setAllocFieldErrors] = useState({})
  const [allocServerError, setAllocServerError] = useState('')
  const [allocSubmitting, setAllocSubmitting] = useState(false)

  // Modal xác nhận gỡ người thụ hưởng / thu hồi phân bổ
  const [confirmRemoveBen, setConfirmRemoveBen] = useState(null)
  const [confirmRevokeAlloc, setConfirmRevokeAlloc] = useState(null)
  const [confirmLoading, setConfirmLoading] = useState(false)
  const [confirmError, setConfirmError] = useState('')

  useEffect(() => {
    let cancelled = false
    getOwnerVaults()
      .then((res) => {
        if (cancelled) return
        const list = res?.items || []
        setVaults(list)
        setSelectedVaultId((prev) => (prev && list.some((v) => v.vaultId === prev) ? prev : list[0]?.vaultId || ''))
        setVaultsError('')
      })
      .catch((err) => {
        if (cancelled) return
        setVaultsError(translateApiError(err))
      })
      .finally(() => {
        if (!cancelled) setVaultsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [vaultReloadTick])

  useEffect(() => {
    if (!selectedVaultId) return undefined
    let cancelled = false
    Promise.all([getVaultAssets(selectedVaultId), getVaultBeneficiaries(selectedVaultId)])
      .then(([assetRes, benRes]) => {
        if (cancelled) return
        setAssets(assetRes?.items || [])
        setBeneficiaries(benRes?.items || [])
        setRevokedHistory(benRes?.revokedHistory || [])
        setDetailError('')
      })
      .catch((err) => {
        if (cancelled) return
        setDetailError(translateApiError(err))
      })
      .finally(() => {
        if (!cancelled) setDetailLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedVaultId, detailReloadTick])

  const selectedVault = useMemo(
    () => vaults.find((v) => v.vaultId === selectedVaultId) || null,
    [vaults, selectedVaultId],
  )

  const refreshAll = () => {
    setDetailLoading(true)
    setVaultReloadTick((t) => t + 1)
    setDetailReloadTick((t) => t + 1)
  }

  const handleVaultChange = (e) => {
    setDetailLoading(true)
    setDetailError('')
    setSuccessNotice('')
    setSelectedVaultId(e.target.value)
  }

  const openAllocModal = ({ scope = 'asset', assetId = '', email = '' } = {}) => {
    const fallbackAsset = assets.find((a) => a.remainingPercentage > 0)?.assetId || assets[0]?.assetId || ''
    setAllocScope(scope)
    setAllocAssetId(assetId || fallbackAsset)
    setAllocEmail(email)
    setAllocPercentage('')
    setAllocNote('')
    setAllocFieldErrors({})
    setAllocServerError('')
    setShowAllocModal(true)
  }

  const modalSelectedAsset = useMemo(
    () => assets.find((a) => a.assetId === allocAssetId) || null,
    [assets, allocAssetId],
  )

  const handleSubmitAllocation = async (e) => {
    e.preventDefault()
    const nextErrors = {}
    const cleanEmail = allocEmail.trim()
    const emailErr = validateEmail(cleanEmail)
    if (emailErr) {
      nextErrors.email = emailErr
    } else if (user?.email && cleanEmail.toLowerCase() === user.email.toLowerCase()) {
      nextErrors.email = 'Bạn không thể tự chỉ định chính mình làm người thụ hưởng.'
    }

    if (allocScope === 'asset' && !allocAssetId) {
      nextErrors.assetId = 'Vui lòng chọn tài sản cần phân bổ.'
    }

    const pct = Number(allocPercentage)
    if (!allocPercentage || !Number.isFinite(pct) || pct <= 0 || pct > 100) {
      nextErrors.percentage = 'Vui lòng nhập tỷ lệ phân bổ từ 1% đến 100%.'
    } else if (allocScope === 'asset' && modalSelectedAsset && pct > modalSelectedAsset.remainingPercentage) {
      nextErrors.percentage = `Tài sản này chỉ còn ${modalSelectedAsset.remainingPercentage}% chưa phân bổ.`
    }

    setAllocFieldErrors(nextErrors)
    setAllocServerError('')
    if (Object.keys(nextErrors).length > 0) return

    setAllocSubmitting(true)
    try {
      if (allocScope === 'asset') {
        await allocateAsset(selectedVaultId, allocAssetId, {
          email: cleanEmail,
          percentage: pct,
          note: allocNote.trim(),
        })
        setSuccessNotice(`Đã phân bổ ${pct}% tài sản cho ${cleanEmail}.`)
      } else {
        const res = await allocateVault(selectedVaultId, {
          email: cleanEmail,
          percentage: pct,
          note: allocNote.trim(),
        })
        setSuccessNotice(
          res?.skippedCount > 0
            ? `Đã phân bổ ${pct}% cho ${res.appliedCount} tài sản đủ tỷ lệ trống (bỏ qua ${res.skippedCount} tài sản đã vượt giới hạn).`
            : `Đã phân bổ ${pct}% cho ${res?.appliedCount ?? 0} tài sản trong kho.`,
        )
      }
      setShowAllocModal(false)
      refreshAll()
    } catch (err) {
      setAllocServerError(translateApiError(err))
    } finally {
      setAllocSubmitting(false)
    }
  }

  const handleConfirmRemoveBeneficiary = async () => {
    if (!confirmRemoveBen) return
    setConfirmLoading(true)
    setConfirmError('')
    try {
      await removeVaultBeneficiary(selectedVaultId, confirmRemoveBen.beneficiaryId)
      setSuccessNotice(`Đã gỡ ${confirmRemoveBen.fullName} khỏi kho và thu hồi các phân bổ liên quan.`)
      setConfirmRemoveBen(null)
      refreshAll()
    } catch (err) {
      setConfirmError(translateApiError(err))
    } finally {
      setConfirmLoading(false)
    }
  }

  const handleConfirmRevokeAllocation = async () => {
    if (!confirmRevokeAlloc) return
    setConfirmLoading(true)
    setConfirmError('')
    try {
      await revokeAllocation(selectedVaultId, confirmRevokeAlloc.assetId, confirmRevokeAlloc.allocationId)
      setSuccessNotice(`Đã thu hồi lượt phân bổ ${confirmRevokeAlloc.percentage}% của ${confirmRevokeAlloc.beneficiaryName}.`)
      setConfirmRevokeAlloc(null)
      refreshAll()
    } catch (err) {
      setConfirmError(translateApiError(err))
    } finally {
      setConfirmLoading(false)
    }
  }

  const activeBeneficiaries = useMemo(
    () => beneficiaries.filter((b) => b.status === 'Active'),
    [beneficiaries],
  )
  const completedAssetsCount = useMemo(
    () => assets.filter((a) => a.allocatedPercentage === 100).length,
    [assets],
  )
  const totalActiveAllocations = useMemo(
    () => assets.reduce((sum, a) => sum + a.allocations.length, 0),
    [assets],
  )

  const normalizedQuery = normalizeText(search)

  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      if (completionFilter === 'incomplete' && asset.allocatedPercentage === 100) return false
      if (completionFilter === 'complete' && asset.allocatedPercentage !== 100) return false
      if (normalizedQuery) {
        const benText = asset.allocations.map((a) => `${a.beneficiaryName} ${a.beneficiaryEmail}`).join(' ')
        const hay = normalizeText(`${asset.name} ${asset.category} ${benText}`)
        if (!hay.includes(normalizedQuery)) return false
      }
      return true
    })
  }, [assets, completionFilter, normalizedQuery])

  const filteredBeneficiaries = useMemo(() => {
    if (!normalizedQuery) return beneficiaries
    return beneficiaries.filter((b) => {
      const assetNames = [...b.activeAllocations, ...b.revokedAllocations].map((a) => a.assetName).join(' ')
      const hay = normalizeText(`${b.fullName} ${b.email} ${assetNames}`)
      return hay.includes(normalizedQuery)
    })
  }, [beneficiaries, normalizedQuery])

  const beneficiaryColumns = [
    {
      key: 'fullName',
      label: 'Người thụ hưởng',
      render: (row) => (
        <div>
          <div className="fw-semibold">{row.fullName}</div>
          <div className="fs-13 av-muted">{row.email}</div>
        </div>
      ),
    },
    {
      key: 'allocations',
      label: 'Phân bổ hiệu lực',
      render: (row) => (
        row.activeAllocations.length > 0 ? (
          <div className="d-flex flex-wrap gap-2">
            {row.activeAllocations.map((a) => (
              <span key={a.allocationId} className="av-notif-code">
                {a.assetName}: {a.percentage}%
              </span>
            ))}
          </div>
        ) : (
          <span className="fs-13 av-muted">Không còn phân bổ hiệu lực</span>
        )
      ),
    },
    {
      key: 'status',
      label: 'Trạng thái',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Thao tác',
      render: (row) => (
        <div className="d-flex gap-2 flex-wrap">
          <button
            type="button"
            className="av-ghost-btn is-sm"
            onClick={() => openAllocModal({ scope: 'asset', email: row.email })}
          >
            <Plus size={15} aria-hidden="true" />
            <span>Phân bổ thêm</span>
          </button>
          {row.status === 'Active' && (
            <button
              type="button"
              className="av-ghost-btn is-sm"
              style={{ color: 'var(--av-red)', borderColor: 'var(--av-red-border)' }}
              onClick={() => {
                setConfirmError('')
                setConfirmRemoveBen(row)
              }}
            >
              <UserMinus size={15} aria-hidden="true" />
              <span>Gỡ khỏi kho</span>
            </button>
          )}
        </div>
      ),
    },
  ]

  const revokedColumns = [
    {
      key: 'beneficiaryName',
      label: 'Người thụ hưởng',
      render: (row) => (
        <div>
          <div className="fw-semibold">{row.beneficiaryName}</div>
          <div className="fs-13 av-muted">{row.beneficiaryEmail}</div>
        </div>
      ),
    },
    { key: 'assetName', label: 'Tài sản' },
    {
      key: 'percentage',
      label: 'Tỷ lệ cũ',
      render: (row) => <span className="fw-semibold">{row.percentage}%</span>,
    },
    {
      key: 'revokedAt',
      label: 'Thời điểm thu hồi',
      render: (row) => <span className="fs-14 av-muted">{formatDateTime(row.revokedAt)}</span>,
    },
    {
      key: 'status',
      label: 'Trạng thái',
      render: () => <StatusBadge status="Revoked" />,
    },
  ]

  if (vaultsLoading) {
    return (
      <>
        <PageHeader
          title="Người thụ hưởng"
          subtitle="Chỉ định người thụ hưởng bằng email và phân bổ tỷ lệ thừa kế cho từng tài sản hoặc cả kho."
        />
        <div className="av-panel" aria-busy="true" aria-label="Đang tải danh sách kho">
          <div className="av-skeleton">
            <div className="av-skeleton-line" style={{ width: '45%' }} />
            <div className="av-skeleton-line" />
            <div className="av-skeleton-line" style={{ width: '75%' }} />
          </div>
        </div>
      </>
    )
  }

  if (vaultsError) {
    return (
      <>
        <PageHeader title="Người thụ hưởng" />
        <div className="av-panel">
          <Alert variant="error">{vaultsError}</Alert>
          <div className="d-flex justify-content-end">
            <button
              type="button"
              className="av-ghost-btn is-sm"
              onClick={() => {
                setVaultsLoading(true)
                setVaultReloadTick((t) => t + 1)
              }}
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          </div>
        </div>
      </>
    )
  }

  if (!vaults.length) {
    return (
      <>
        <PageHeader
          title="Người thụ hưởng"
          subtitle="Chỉ định người thụ hưởng bằng email và phân bổ tỷ lệ thừa kế cho từng tài sản hoặc cả kho."
        />
        <div className="av-panel av-empty">
          <span className="av-icon-tile">
            <Users size={22} aria-hidden="true" />
          </span>
          <h2>Chưa có kho lưu trữ nào</h2>
          <p>Hãy tạo kho lưu trữ và thêm tài sản số trước khi chỉ định người thụ hưởng.</p>
        </div>
      </>
    )
  }

  return (
    <>
      <PageHeader
        title="Người thụ hưởng"
        subtitle="Chỉ định người thụ hưởng bằng email tài khoản đã đăng ký và phân bổ tỷ lệ thừa kế hợp lệ."
        actions={(
          <button
            type="button"
            className="av-btn is-sm"
            disabled={!assets.length}
            onClick={() => openAllocModal({ scope: 'asset' })}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Phân bổ tài sản</span>
          </button>
        )}
      />

      {/* Thanh chọn kho */}
      <div className="av-vault-bar">
        <div className="av-vault-bar-left">
          <label htmlFor="owner-vault-select" className="av-vault-bar-label mb-0">
            Kho đang quản lý
          </label>
          <select
            id="owner-vault-select"
            className="av-input av-vault-select"
            value={selectedVaultId}
            onChange={handleVaultChange}
          >
            {vaults.map((v) => (
              <option key={v.vaultId} value={v.vaultId}>{v.name}</option>
            ))}
          </select>
          {selectedVault && <StatusBadge status={selectedVault.status} />}
        </div>
        <div className="av-vault-bar-right">
          Đã phân bổ đủ 100%: <strong>{completedAssetsCount}/{assets.length} tài sản</strong>
        </div>
      </div>

      {/* Thẻ tóm tắt */}
      <div className="av-stat-grid">
        <div className="av-stat-card">
          <span className="av-stat-label">Người thụ hưởng hiệu lực</span>
          <strong className="av-stat-value">{activeBeneficiaries.length}</strong>
          <span className="av-stat-sub">Đang nhận phân bổ trong kho</span>
        </div>
        <div className="av-stat-card">
          <span className="av-stat-label">Tài sản đạt 100%</span>
          <strong className="av-stat-value">{completedAssetsCount}</strong>
          <span className="av-stat-sub">Đủ điều kiện kích hoạt kho</span>
        </div>
        <div className="av-stat-card">
          <span className="av-stat-label">Tài sản cần bổ sung</span>
          <strong className="av-stat-value">{Math.max(0, assets.length - completedAssetsCount)}</strong>
          <span className="av-stat-sub">Chưa phân bổ đủ 100%</span>
        </div>
        <div className="av-stat-card">
          <span className="av-stat-label">Lượt phân bổ hiệu lực</span>
          <strong className="av-stat-value">{totalActiveAllocations}</strong>
          <span className="av-stat-sub">Tổng lượt phân bổ đang áp dụng</span>
        </div>
      </div>

      <Alert variant="success">{successNotice}</Alert>

      {/* Thanh công cụ tab + lọc */}
      <div className="av-toolbar">
        <div className="av-filter-tabs" role="tablist" aria-label="Chế độ xem phân bổ">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'assets'}
            className={`av-filter-tab ${activeTab === 'assets' ? 'is-active' : ''}`.trim()}
            onClick={() => setActiveTab('assets')}
          >
            Theo tài sản ({assets.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'beneficiaries'}
            className={`av-filter-tab ${activeTab === 'beneficiaries' ? 'is-active' : ''}`.trim()}
            onClick={() => setActiveTab('beneficiaries')}
          >
            Danh sách người thụ hưởng ({activeBeneficiaries.length})
          </button>
        </div>

        <div className="av-toolbar-controls">
          {activeTab === 'assets' && (
            <select
              aria-label="Lọc tiến độ phân bổ"
              className="av-input av-toolbar-select"
              value={completionFilter}
              onChange={(e) => setCompletionFilter(e.target.value)}
            >
              <option value="all">Tất cả tài sản</option>
              <option value="incomplete">Chưa đủ 100%</option>
              <option value="complete">Đã đủ 100%</option>
            </select>
          )}
          <div className="av-search-wrap">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              className="av-input"
              aria-label="Tìm kiếm phân bổ hoặc người thụ hưởng"
              placeholder="Tìm tên tài sản, người thụ hưởng, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {detailError ? (
        <div className="av-panel">
          <Alert variant="error">{detailError}</Alert>
          <div className="d-flex justify-content-end">
            <button type="button" className="av-ghost-btn is-sm" onClick={refreshAll}>
              <RotateCcw size={16} aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          </div>
        </div>
      ) : detailLoading ? (
        <div className="av-panel" aria-busy="true" aria-label="Đang tải dữ liệu phân bổ">
          <div className="av-skeleton">
            <div className="av-skeleton-line" style={{ width: '48%' }} />
            <div className="av-skeleton-line" />
            <div className="av-skeleton-line" style={{ width: '80%' }} />
          </div>
        </div>
      ) : activeTab === 'assets' ? (
        filteredAssets.length === 0 ? (
          <div className="av-panel av-empty">
            <span className="av-icon-tile">
              <UserCheck size={22} aria-hidden="true" />
            </span>
            <h2>Không tìm thấy tài sản phù hợp</h2>
            <p>Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc tiến độ phân bổ.</p>
          </div>
        ) : (
          <div className="av-alloc-grid">
            {filteredAssets.map((asset) => {
              const isFull = asset.allocatedPercentage === 100
              return (
                <article key={asset.assetId} className="av-alloc-card">
                  <div className="av-alloc-card-head">
                    <div>
                      <h2 className="av-alloc-title">{asset.name}</h2>
                      <p className="av-alloc-sub">{asset.category}</p>
                    </div>
                    <div className="d-flex align-items-center gap-2 flex-wrap">
                      <StatusBadge
                        status={isFull ? 'Completed' : asset.allocatedPercentage > 0 ? 'InProgress' : 'PendingVerification'}
                        label={
                          isFull
                            ? 'Đã đủ 100%'
                            : asset.allocatedPercentage > 0
                              ? `Còn trống ${asset.remainingPercentage}%`
                              : 'Chưa phân bổ'
                        }
                      />
                      <button
                        type="button"
                        className="av-ghost-btn is-sm"
                        disabled={isFull}
                        onClick={() => openAllocModal({ scope: 'asset', assetId: asset.assetId })}
                      >
                        <Plus size={15} aria-hidden="true" />
                        <span>Phân bổ thêm</span>
                      </button>
                    </div>
                  </div>

                  <div className="av-alloc-progress-head">
                    <span>Tổng tỷ lệ đã phân bổ</span>
                    <strong>{asset.allocatedPercentage}% / 100%</strong>
                  </div>
                  <div
                    className="av-alloc-bar"
                    role="progressbar"
                    aria-valuenow={asset.allocatedPercentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className={`av-alloc-bar-fill ${isFull ? 'is-complete' : ''}`.trim()}
                      style={{ width: `${asset.allocatedPercentage}%` }}
                    />
                  </div>

                  {asset.allocations.length > 0 ? (
                    <div className="av-alloc-chips">
                      {asset.allocations.map((alloc) => (
                        <div key={alloc.allocationId} className="av-alloc-chip">
                          <span className="av-alloc-chip-pct">{alloc.percentage}%</span>
                          <div>
                            <div className="fw-semibold">{alloc.beneficiaryName}</div>
                            <div className="fs-13 av-muted">{alloc.beneficiaryEmail}</div>
                          </div>
                          <button
                            type="button"
                            className="av-alloc-chip-remove"
                            aria-label={`Thu hồi phân bổ của ${alloc.beneficiaryName} tại ${asset.name}`}
                            title="Thu hồi phân bổ này"
                            onClick={() => {
                              setConfirmError('')
                              setConfirmRevokeAlloc({ ...alloc, assetId: asset.assetId, assetName: asset.name })
                            }}
                          >
                            <X size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="av-muted fs-14 mb-0">
                      Chưa có người thụ hưởng nào được phân bổ cho tài sản này.
                    </p>
                  )}
                </article>
              )
            })}
          </div>
        )
      ) : (
        <>
          <DataTable
            columns={beneficiaryColumns}
            rows={filteredBeneficiaries}
            rowKey="beneficiaryId"
            emptyIcon={Users}
            emptyTitle="Chưa có người thụ hưởng nào trong kho"
            emptyDescription="Nhấn Phân bổ tài sản để chỉ định người thụ hưởng bằng email tài khoản đã đăng ký."
            caption="Danh sách người thụ hưởng thuộc kho"
          />

          {revokedHistory.length > 0 && (
            <>
              <h2 className="av-section-title-sm">Lịch sử phân bổ đã thu hồi</h2>
              <DataTable
                columns={revokedColumns}
                rows={revokedHistory}
                rowKey="allocationId"
                caption="Lịch sử phân bổ đã thu hồi"
              />
            </>
          )}
        </>
      )}

      {/* Modal phân bổ tài sản / cả kho */}
      <AvModal
        show={showAllocModal}
        onHide={() => !allocSubmitting && setShowAllocModal(false)}
        title="Phân bổ tài sản cho người thụ hưởng"
        subtitle="Chọn người thụ hưởng qua email tài khoản đã đăng ký và tỷ lệ phần trăm hợp lệ."
        footer={(
          <>
            <button
              type="button"
              className="av-ghost-btn is-sm"
              onClick={() => setShowAllocModal(false)}
              disabled={allocSubmitting}
            >
              Hủy
            </button>
            <button
              type="submit"
              form="owner-alloc-form"
              className="av-btn is-sm"
              disabled={allocSubmitting}
            >
              {allocSubmitting ? 'Đang lưu phân bổ...' : 'Lưu phân bổ'}
            </button>
          </>
        )}
      >
        <form id="owner-alloc-form" onSubmit={handleSubmitAllocation} noValidate>
          <Alert variant="error">{allocServerError}</Alert>

          <div className="av-scope-switch" role="group" aria-label="Phạm vi phân bổ">
            <button
              type="button"
              className={`av-scope-btn ${allocScope === 'asset' ? 'is-active' : ''}`.trim()}
              onClick={() => {
                setAllocScope('asset')
                setAllocFieldErrors({})
                setAllocServerError('')
              }}
            >
              Theo từng tài sản
            </button>
            <button
              type="button"
              className={`av-scope-btn ${allocScope === 'vault' ? 'is-active' : ''}`.trim()}
              onClick={() => {
                setAllocScope('vault')
                setAllocFieldErrors({})
                setAllocServerError('')
              }}
            >
              Áp dụng cả kho
            </button>
          </div>

          <TextField
            label="Email người thụ hưởng"
            type="email"
            mark="required"
            placeholder="ten@email.com"
            hint="Email phải thuộc tài khoản đã đăng ký, đang hoạt động và không trùng với email của bạn."
            value={allocEmail}
            onChange={(e) => {
              setAllocEmail(e.target.value)
              setAllocFieldErrors((prev) => ({ ...prev, email: '' }))
            }}
            error={allocFieldErrors.email}
          >
            {activeBeneficiaries.length > 0 && (
              <div className="av-preset-row">
                <span className="fs-13 av-muted">Chọn nhanh:</span>
                {activeBeneficiaries.map((b) => (
                  <button
                    key={b.beneficiaryId}
                    type="button"
                    className="av-preset-btn"
                    onClick={() => {
                      setAllocEmail(b.email)
                      setAllocFieldErrors((prev) => ({ ...prev, email: '' }))
                    }}
                  >
                    {b.fullName}
                  </button>
                ))}
              </div>
            )}
          </TextField>

          {allocScope === 'asset' ? (
            <div className="av-field">
              <label className="av-label" htmlFor="alloc-asset-select">
                Tài sản phân bổ <span className="av-required" aria-hidden="true">*</span>
              </label>
              <select
                id="alloc-asset-select"
                className={`av-input ${allocFieldErrors.assetId ? 'is-invalid' : ''}`.trim()}
                value={allocAssetId}
                onChange={(e) => {
                  setAllocAssetId(e.target.value)
                  setAllocFieldErrors((prev) => ({ ...prev, assetId: '', percentage: '' }))
                }}
              >
                {assets.map((a) => (
                  <option key={a.assetId} value={a.assetId}>
                    {a.name} (còn trống {a.remainingPercentage}%)
                  </option>
                ))}
              </select>
              {allocFieldErrors.assetId && <div className="av-error">{allocFieldErrors.assetId}</div>}
            </div>
          ) : (
            <div className="av-instruction-box mb-3 fs-14">
              Tỷ lệ đã nhập sẽ được áp dụng cho các tài sản trong <strong>{selectedVault?.name}</strong> còn đủ phần trăm trống (không vượt quá 100%).
            </div>
          )}

          <TextField
            label="Tỷ lệ phân bổ (%)"
            type="number"
            min={1}
            max={100}
            mark="required"
            placeholder="Ví dụ: 40"
            value={allocPercentage}
            onChange={(e) => {
              setAllocPercentage(e.target.value)
              setAllocFieldErrors((prev) => ({ ...prev, percentage: '' }))
            }}
            error={allocFieldErrors.percentage}
          >
            <div className="av-preset-row">
              {[25, 50, 100].map((val) => (
                <button
                  key={val}
                  type="button"
                  className="av-preset-btn"
                  onClick={() => {
                    setAllocPercentage(String(val))
                    setAllocFieldErrors((prev) => ({ ...prev, percentage: '' }))
                  }}
                >
                  {val}%
                </button>
              ))}
              {allocScope === 'asset' && modalSelectedAsset && modalSelectedAsset.remainingPercentage > 0 && (
                <button
                  type="button"
                  className="av-preset-btn"
                  onClick={() => {
                    setAllocPercentage(String(modalSelectedAsset.remainingPercentage))
                    setAllocFieldErrors((prev) => ({ ...prev, percentage: '' }))
                  }}
                >
                  Phần còn lại ({modalSelectedAsset.remainingPercentage}%)
                </button>
              )}
            </div>
          </TextField>

          <div className="av-field mb-0">
            <label className="av-label" htmlFor="alloc-note">
              Ghi chú phân bổ <span className="av-optional">(không bắt buộc)</span>
            </label>
            <textarea
              id="alloc-note"
              className="av-textarea"
              style={{ minHeight: 74 }}
              placeholder="Ví dụ: Phần thừa kế chính cho tài khoản tiết kiệm."
              value={allocNote}
              onChange={(e) => setAllocNote(e.target.value)}
            />
          </div>
        </form>
      </AvModal>

      {/* Xác nhận gỡ người thụ hưởng khỏi kho */}
      <ConfirmModal
        show={Boolean(confirmRemoveBen)}
        onHide={() => setConfirmRemoveBen(null)}
        onConfirm={handleConfirmRemoveBeneficiary}
        loading={confirmLoading}
        error={confirmError}
        variant="danger"
        title="Xác nhận gỡ người thụ hưởng"
        message={
          confirmRemoveBen
            ? `Bạn chuẩn bị gỡ ${confirmRemoveBen.fullName} (${confirmRemoveBen.email}) khỏi ${selectedVault?.name}. Toàn bộ ${confirmRemoveBen.activeCount} lượt phân bổ liên quan sẽ chuyển sang trạng thái Đã thu hồi.`
            : ''
        }
        confirmLabel="Gỡ khỏi kho"
      />

      {/* Xác nhận thu hồi 1 phân bổ */}
      <ConfirmModal
        show={Boolean(confirmRevokeAlloc)}
        onHide={() => setConfirmRevokeAlloc(null)}
        onConfirm={handleConfirmRevokeAllocation}
        loading={confirmLoading}
        error={confirmError}
        variant="danger"
        title="Thu hồi phân bổ tài sản"
        message={
          confirmRevokeAlloc
            ? `Thu hồi ${confirmRevokeAlloc.percentage}% của ${confirmRevokeAlloc.beneficiaryName} đối với tài sản "${confirmRevokeAlloc.assetName}"?`
            : ''
        }
        confirmLabel="Thu hồi phân bổ"
      />
    </>
  )
}
