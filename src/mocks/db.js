// "Database" giả cho MSW (test msw/node và khi bật VITE_USE_MOCK=true): người dùng theo hợp đồng BE /api/v1
// + dữ liệu thông báo mô phỏng. Lưu trong localStorage để giữ trạng thái sau F5. Không dùng cho BE thật.
const STORAGE_KEY = 'aeterna.mock.db'
// 4: gộp dữ liệu người dùng /api/v1 (trường id), thông báo và kho/phân bổ người thụ hưởng; cũ hơn → seed lại.
const VERSION = 4

// Đúng quy tắc mật khẩu BE: 12–128 ký tự, có chữ và số.
export const DEMO_PASSWORD = 'Demo-password-2026-vault'
export const DEMO_OTP = '123456'
// Mã khôi phục 2FA mẫu (BE nhận ở /auth/2fa/verify thay cho mã 6 số).
export const DEMO_RECOVERY_CODE = 'ABCDE-23456'

function hoursAgo(hours) {
  return new Date(Date.now() - hours * 3600000).toISOString()
}

function seedNotifications() {
  return [
    // Owner
    {
      id: 'ntf-owner-1',
      role: 'Owner',
      category: 'Asset',
      priority: 'High',
      title: 'Người thụ hưởng đã tải xuống tài liệu bàn giao',
      summary: 'Hệ thống ghi nhận lượt truy cập hợp lệ vào kho di sản của bạn.',
      content: 'Phạm Thụ Hưởng đã xác thực danh tính OTP và xem tài liệu được phân bổ trong hồ sơ bàn giao. Bạn có thể kiểm tra chi tiết thời gian và đối tượng truy cập trong Nhật ký hoạt động.',
      referenceCode: 'LOG-2026-041',
      targetUrl: '/owner/activity-log',
      isRead: false,
      createdAt: hoursAgo(2),
      readAt: null,
    },
    {
      id: 'ntf-owner-2',
      role: 'Owner',
      category: 'Handover',
      priority: 'Normal',
      title: 'Hoàn tất phân bổ 100% cho kho di sản chính',
      summary: 'Tất cả tài sản trong kho đã được chỉ định người thụ hưởng hợp lệ.',
      content: 'Tỷ lệ phân bổ tài sản cho các người thụ hưởng trong kho lưu trữ đã đạt đủ 100%. Bạn có thể rà soát lại danh sách phân bổ hoặc chỉnh sửa tỷ lệ bất kỳ lúc nào trước khi kích hoạt bàn giao.',
      referenceCode: 'ALC-2026-019',
      targetUrl: '/owner/beneficiaries',
      isRead: false,
      createdAt: hoursAgo(14),
      readAt: null,
    },
    {
      id: 'ntf-owner-3',
      role: 'Owner',
      category: 'Security',
      priority: 'Normal',
      title: 'Cập nhật cấu hình xác thực hai lớp',
      summary: 'Tài khoản chủ sở hữu đang bật bảo vệ bằng mã xác thực hai lớp.',
      content: 'Mọi đăng nhập mới và các thao tác nhạy cảm trên kho lưu trữ đều được bảo vệ bởi lớp xác thực bổ sung nhằm đảm bảo an toàn tài khoản.',
      referenceCode: 'SEC-2026-102',
      targetUrl: '/owner/security',
      isRead: true,
      createdAt: hoursAgo(72),
      readAt: hoursAgo(60),
    },

    // Beneficiary (BEN-1)
    {
      id: 'ntf-ben-1',
      role: 'Beneficiary',
      category: 'Asset',
      priority: 'Critical',
      title: 'Bạn có tài sản số mới được mở quyền bàn giao',
      summary: 'Hồ sơ di sản HS-2026-003 đã chuyển sang giai đoạn bàn giao 02 tài sản cho bạn.',
      content: 'Hồ sơ bàn giao HS-2026-003 đã được thẩm định pháp lý phê duyệt và bắt đầu bàn giao. Vui lòng truy cập mục Tài sản được hưởng và hoàn tất xác thực danh tính OTP (hiệu lực 15 phút) để xem chi tiết và tải tài liệu được cấp quyền.',
      referenceCode: 'HS-2026-003',
      targetUrl: '/beneficiary/assets',
      isRead: false,
      createdAt: hoursAgo(1),
      readAt: null,
    },
    {
      id: 'ntf-ben-2',
      role: 'Beneficiary',
      category: 'Handover',
      priority: 'High',
      title: 'Nhắc nhở xác nhận biên nhận bàn giao BN-2026-014',
      summary: 'Hãy xác nhận đã nhận bàn giao sau khi kiểm tra tài liệu để đóng hồ sơ.',
      content: 'Sau khi hoàn tất tải xuống tài liệu và kiểm tra thông tin quyền tiếp nhận thuộc mã biên nhận BN-2026-014, vui lòng xác nhận đã nhận bàn giao tại mục Biên nhận để hệ thống ghi nhận hoàn tất.',
      referenceCode: 'BN-2026-014',
      targetUrl: '/beneficiary/receipts',
      isRead: false,
      createdAt: hoursAgo(8),
      readAt: null,
    },
    {
      id: 'ntf-ben-3',
      role: 'Beneficiary',
      category: 'Asset',
      priority: 'Normal',
      title: 'Biên nhận bàn giao BN-2025-072 đã hoàn tất lưu trữ',
      summary: 'Hồ sơ bàn giao tài khoản lưu trữ đám mây đã được đóng sổ thành công.',
      content: 'Hệ thống đã ghi nhận xác nhận hoàn tất bàn giao của bạn đối với mã biên nhận BN-2025-072. Bạn có thể tra cứu lại biên nhận bất kỳ lúc nào.',
      referenceCode: 'BN-2025-072',
      targetUrl: '/beneficiary/receipts',
      isRead: true,
      createdAt: hoursAgo(140),
      readAt: hoursAgo(135),
    },

    // Executor
    {
      id: 'ntf-exec-1',
      role: 'Executor',
      category: 'Handover',
      priority: 'Critical',
      title: 'Kích hoạt quy trình bàn giao hồ sơ HS-2026-001',
      summary: 'Chủ sở hữu Nguyễn Minh Khang không phản hồi điểm danh định kỳ sau thời gian ân hạn.',
      content: 'Hồ sơ di sản số HS-2026-001 đã mở ở trạng thái chờ xử lý của Người thi hành. Vui lòng kiểm tra danh sách tài sản ủy quyền và nộp tài liệu xác minh pháp lý để mở khóa kho.',
      referenceCode: 'HS-2026-001',
      targetUrl: '/executor/orders',
      isRead: false,
      createdAt: hoursAgo(2),
      readAt: null,
    },
    {
      id: 'ntf-exec-2',
      role: 'Executor',
      category: 'Verification',
      priority: 'High',
      title: 'Yêu cầu bổ sung tài liệu cho hồ sơ HS-2026-002',
      summary: 'Thẩm định viên đề nghị bổ sung bản sao trích lục khai tử rõ nét hơn.',
      content: 'Hồ sơ HS-2026-002 đã được chuyển về trạng thái Yêu cầu bổ sung. Vui lòng kiểm tra phản hồi của thẩm định viên và tải lên bản quét rõ nét hơn.',
      referenceCode: 'HS-2026-002',
      targetUrl: '/executor/pending',
      isRead: false,
      createdAt: hoursAgo(6),
      readAt: null,
    },
    {
      id: 'ntf-exec-3',
      role: 'Executor',
      category: 'Verification',
      priority: 'Normal',
      title: 'Hồ sơ HS-2026-003 đã được thẩm định pháp lý phê duyệt',
      summary: 'Người xác minh pháp lý đã ký xác nhận điện tử cấp phép mở khóa kho lưu trữ.',
      content: 'Hồ sơ HS-2026-003 đã được phê duyệt hợp lệ và mở quyền bàn giao tài sản tới các người thụ hưởng đã chỉ định.',
      referenceCode: 'HS-2026-003',
      targetUrl: '/executor/approved',
      isRead: true,
      createdAt: hoursAgo(28),
      readAt: hoursAgo(24),
    },

    // LegalVerifier
    {
      id: 'ntf-ver-1',
      role: 'LegalVerifier',
      category: 'Verification',
      priority: 'Critical',
      title: 'Hồ sơ HS-2026-004 mới nộp chờ thẩm định',
      summary: 'Người thi hành Trần Thi Hành vừa gửi yêu cầu xác minh giấy chứng tử.',
      content: 'Hồ sơ HS-2026-004 đang nằm trong hàng đợi chờ thẩm định pháp lý. Vui lòng kiểm tra tính hợp lệ của tài liệu và thực hiện ký xác nhận điện tử.',
      referenceCode: 'HS-2026-004',
      targetUrl: '/verifier/pending',
      isRead: false,
      createdAt: hoursAgo(1),
      readAt: null,
    },
    {
      id: 'ntf-ver-2',
      role: 'LegalVerifier',
      category: 'Verification',
      priority: 'High',
      title: 'Người thi hành đã bổ sung tài liệu cho HS-2026-002',
      summary: 'Tệp đính kèm mới đã được cập nhật thay thế bản quét cũ bị mờ.',
      content: 'Người thi hành đã tải lên bản quét mới cho hồ sơ HS-2026-002 theo yêu cầu bổ sung trước đó. Hồ sơ đã sẵn sàng để thẩm định lại.',
      referenceCode: 'HS-2026-002',
      targetUrl: '/verifier/additional-requests',
      isRead: false,
      createdAt: hoursAgo(6),
      readAt: null,
    },
    {
      id: 'ntf-ver-3',
      role: 'LegalVerifier',
      category: 'System',
      priority: 'Normal',
      title: 'Chứng thư ký xác nhận điện tử hoạt động ổn định',
      summary: 'Chứng thư số công chứng viên của bạn còn hiệu lực đến 31/12/2027.',
      content: 'Cổng xác thực chữ ký điện tử ghi nhận chứng thư số của bạn đang hoạt động bình thường và đủ điều kiện ký duyệt mở khóa kho lưu trữ.',
      referenceCode: 'SIG-2026-011',
      targetUrl: '/verifier/approved',
      isRead: true,
      createdAt: hoursAgo(96),
      readAt: hoursAgo(90),
    },

    // Admin
    {
      id: 'ntf-adm-1',
      role: 'Admin',
      category: 'Security',
      priority: 'Critical',
      title: 'Cảnh báo nhiều lần đăng nhập sai liên tiếp',
      summary: 'Phát hiện 05 lần nhập sai mật khẩu liên tiếp dẫn tới khóa tạm thời tài khoản.',
      content: 'Hệ thống giám sát bảo mật đã tự động tạm khóa phiên truy cập đáng ngờ và ghi nhận sự kiện vào nhật ký kiểm toán để quản trị viên rà soát.',
      referenceCode: 'AUD-2026-309',
      targetUrl: '/admin/audit-logs',
      isRead: false,
      createdAt: hoursAgo(1),
      readAt: null,
    },
    {
      id: 'ntf-adm-2',
      role: 'Admin',
      category: 'System',
      priority: 'High',
      title: 'Có tài khoản mới đăng ký chờ rà soát phân quyền',
      summary: 'Tài khoản người dùng mới vừa hoàn tất xác minh email và được gán vai trò mặc định.',
      content: 'Vui lòng kiểm tra danh sách người dùng và phân quyền RBAC nếu tài khoản cần cấp thêm vai trò chuyên môn.',
      referenceCode: 'USR-2026-052',
      targetUrl: '/admin/users',
      isRead: false,
      createdAt: hoursAgo(9),
      readAt: null,
    },
    {
      id: 'ntf-adm-3',
      role: 'Admin',
      category: 'Handover',
      priority: 'Normal',
      title: 'Báo cáo tổng hợp hồ sơ bàn giao tuần này',
      summary: 'Hệ thống ghi nhận 04 hồ sơ đang xử lý và 01 hồ sơ mới kích hoạt bàn giao.',
      content: 'Tất cả quy trình kiểm tra định kỳ còn sống, xác minh pháp lý và dịch vụ lưu trữ khóa mã hóa đang vận hành bình thường.',
      referenceCode: 'RPT-2026-W48',
      targetUrl: '/admin/handovers',
      isRead: true,
      createdAt: hoursAgo(48),
      readAt: hoursAgo(40),
    },
  ]
}

function buildVaultPair(ownerId, suffix) {
  const v1 = `vault-${suffix}-1`
  const v2 = `vault-${suffix}-2`
  return {
    vaults: [
      {
        vaultId: v1,
        ownerId,
        name: 'Kho di sản gia đình',
        status: 'Active',
        description: 'Tài khoản tài chính, ví lưu trữ lạnh và hồ sơ giấy tờ pháp lý gia đình.',
        createdAt: hoursAgo(720),
      },
      {
        vaultId: v2,
        ownerId,
        name: 'Kho tài sản công việc',
        status: 'Draft',
        description: 'Tên miền, hạ tầng máy chủ và kho mã nguồn doanh nghiệp.',
        createdAt: hoursAgo(240),
      },
    ],
    assets: [
      {
        assetId: `asset-${suffix}-101`,
        vaultId: v1,
        name: 'Tài khoản tiết kiệm Vietcombank Priority',
        category: 'Tài khoản tài chính',
        status: 'Active',
        updatedAt: hoursAgo(12),
      },
      {
        assetId: `asset-${suffix}-102`,
        vaultId: v1,
        name: 'Ví lưu trữ lạnh Ledger Nano X',
        category: 'Ví tiền mã hóa',
        status: 'Active',
        updatedAt: hoursAgo(24),
      },
      {
        assetId: `asset-${suffix}-103`,
        vaultId: v1,
        name: 'Kho tài liệu pháp lý & Hồ sơ bất động sản',
        category: 'Tài liệu quan trọng',
        status: 'Active',
        updatedAt: hoursAgo(48),
      },
      {
        assetId: `asset-${suffix}-201`,
        vaultId: v2,
        name: 'Tài khoản Google Workspace & Tên miền',
        category: 'Tài sản số doanh nghiệp',
        status: 'Active',
        updatedAt: hoursAgo(36),
      },
      {
        assetId: `asset-${suffix}-202`,
        vaultId: v2,
        name: 'Tài khoản GitHub Organization & Chứng chỉ',
        category: 'Tài sản số doanh nghiệp',
        status: 'Active',
        updatedAt: hoursAgo(72),
      },
    ],
    allocations: [
      {
        allocationId: `alloc-${suffix}-1`,
        vaultId: v1,
        assetId: `asset-${suffix}-101`,
        beneficiaryId: 4,
        percentage: 60,
        note: 'Phần thừa kế ưu tiên theo di nguyện.',
        status: 'Active',
        createdAt: hoursAgo(360),
        revokedAt: null,
      },
      {
        allocationId: `alloc-${suffix}-2`,
        vaultId: v1,
        assetId: `asset-${suffix}-102`,
        beneficiaryId: 4,
        percentage: 60,
        note: 'Phân bổ chính.',
        status: 'Active',
        createdAt: hoursAgo(350),
        revokedAt: null,
      },
      {
        allocationId: `alloc-${suffix}-3`,
        vaultId: v1,
        assetId: `asset-${suffix}-102`,
        beneficiaryId: 2,
        percentage: 40,
        note: 'Quản lý hỗ trợ thanh khoản.',
        status: 'Active',
        createdAt: hoursAgo(340),
        revokedAt: null,
      },
      {
        allocationId: `alloc-${suffix}-4`,
        vaultId: v2,
        assetId: `asset-${suffix}-201`,
        beneficiaryId: 3,
        percentage: 50,
        note: 'Bàn giao quyền duy trì tên miền.',
        status: 'Active',
        createdAt: hoursAgo(120),
        revokedAt: null,
      },
    ],
  }
}

function seedVaultData() {
  const ownerPrimary = buildVaultPair(1, 'own')
  const ownerMulti = buildVaultPair(6, 'mul')
  return {
    vaults: [...ownerPrimary.vaults, ...ownerMulti.vaults],
    assets: [...ownerPrimary.assets, ...ownerMulti.assets],
    allocations: [...ownerPrimary.allocations, ...ownerMulti.allocations],
  }
}

function seed() {
  const base = { password: DEMO_PASSWORD, status: 'Active', emailVerified: true, twoFactorMethod: null }
  const vaultData = seedVaultData()
  return {
    version: VERSION,
    nextUserId: 8,
    users: [
      { ...base, id: 1, fullName: 'Nguyễn Văn Chủ', email: 'owner@example.com', roles: ['Owner'], twoFactorMethod: 'Email' },
      { ...base, id: 2, fullName: 'Trần Thi Hành', email: 'executor@example.com', roles: ['Executor'] },
      { ...base, id: 3, fullName: 'Lê Thẩm Định', email: 'verifier@example.com', roles: ['LegalVerifier'] },
      { ...base, id: 4, fullName: 'Phạm Thụ Hưởng', email: 'beneficiary@example.com', roles: ['Beneficiary'] },
      { ...base, id: 5, fullName: 'Quản Trị Viên', email: 'admin@example.com', roles: ['Admin'] },
      { ...base, id: 6, fullName: 'Đa Vai Trò', email: 'multi@example.com', roles: ['Owner', 'Executor'] },
      { ...base, id: 7, fullName: 'Nguyễn Minh Anh', email: 'minhanh@example.com', roles: ['Owner'] },
      { ...base, id: 99, fullName: 'Tài Khoản Khóa', email: 'locked@example.com', roles: ['Owner'], status: 'Locked' },
    ],
    notifications: seedNotifications(),
    vaults: vaultData.vaults,
    assets: vaultData.assets,
    allocations: vaultData.allocations,
    // token → userId
    accessTokens: {},
    refreshTokens: {},
    // challengeId → { userId, expiresAt } (2FA đăng nhập)
    challenges: {},
  }
}

function hasStorage() {
  try {
    return typeof window !== 'undefined' && !!window.localStorage
  } catch {
    return false
  }
}

let state = null

function load() {
  if (state) return state
  if (hasStorage()) {
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY))
      if (saved?.version === VERSION) {
        state = saved
        return state
      }
    } catch {
      /* dữ liệu hỏng → seed lại */
    }
  }
  state = seed()
  return state
}

export function db() {
  return load()
}

export function persist() {
  if (hasStorage()) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(load()))
}

/** Dùng trong test để có dữ liệu sạch. */
export function resetDb() {
  state = seed()
  if (hasStorage()) window.localStorage.removeItem(STORAGE_KEY)
}

export function randomId(len = 32) {
  const chars = 'abcdef0123456789'
  let out = ''
  for (let i = 0; i < len; i += 1) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}
