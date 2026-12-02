// "Database" giả cho môi trường mô phỏng cục bộ. Lưu trong localStorage để giữ trạng thái sau F5.
const STORAGE_KEY = 'aeterna.mock.db'
const VERSION = 2

export const DEMO_PASSWORD = 'Owner@123456'
export const DEMO_OTP = '123456'

function hoursAgo(hours) {
  return new Date(Date.now() - hours * 3600000).toISOString()
}

function seedNotifications() {
  return [
    // Owner
    {
      id: 'ntf-owner-1',
      role: 'Owner',
      category: 'System',
      priority: 'High',
      title: 'Sắp đến hạn điểm danh sự sống định kỳ',
      summary: 'Chu kỳ xác nhận an toàn của kho di sản sẽ hết hạn trong 3 ngày tới.',
      content: 'Hệ thống ghi nhận lần điểm danh gần nhất của bạn đã qua 27 ngày. Vui lòng thực hiện xác nhận định kỳ trong mục Điểm danh sự sống để tránh kích hoạt quy trình chờ bàn giao ngoài ý muốn.',
      referenceCode: 'CHK-2026-041',
      targetUrl: '/owner/proof-of-life',
      isRead: false,
      createdAt: hoursAgo(2),
      readAt: null,
    },
    {
      id: 'ntf-owner-2',
      role: 'Owner',
      category: 'Handover',
      priority: 'Normal',
      title: 'Người thi hành đã xác nhận ủy quyền',
      summary: 'Trần Thi Hành đã chấp nhận vai trò người thi hành cho kho di sản của bạn.',
      content: 'Người thi hành Trần Thi Hành đã hoàn tất xác nhận tham gia bảo trợ hồ sơ di sản. Bạn có thể cập nhật phạm vi ủy quyền hoặc thu hồi bất kỳ lúc nào khi tài khoản còn hoạt động.',
      referenceCode: 'EXE-2026-019',
      targetUrl: '/owner/executor',
      isRead: false,
      createdAt: hoursAgo(14),
      readAt: null,
    },
    {
      id: 'ntf-owner-3',
      role: 'Owner',
      category: 'Security',
      priority: 'Normal',
      title: 'Đã bật xác thực hai lớp qua Email',
      summary: 'Tài khoản chủ sở hữu của bạn đã được bảo vệ bằng mã OTP hai lớp.',
      content: 'Mọi phiên đăng nhập mới hoặc thao tác thay đổi cấu hình bàn giao sẽ yêu cầu xác thực OTP hai lớp để đảm bảo an toàn tối đa cho kho lưu trữ.',
      referenceCode: 'SEC-2026-102',
      targetUrl: '/owner/security',
      isRead: true,
      createdAt: hoursAgo(72),
      readAt: hoursAgo(60),
    },

    // Executor
    {
      id: 'ntf-exec-1',
      role: 'Executor',
      category: 'Handover',
      priority: 'Critical',
      title: 'Kích hoạt quy trình bàn giao hồ sơ HS-2026-001',
      summary: 'Chủ sở hữu Nguyễn Minh Khang không phản hồi điểm danh định kỳ sau thời gian ân hạn.',
      content: 'Hồ sơ di sản số HS-2026-001 của chủ sở hữu Nguyễn Minh Khang đã chuyển sang trạng thái Mới kích hoạt. Vui lòng kiểm tra danh sách tài sản ủy quyền, hướng dẫn bàn giao và nộp giấy chứng tử để thẩm định pháp lý.',
      referenceCode: 'HS-2026-001',
      targetUrl: '/executor/orders',
      isRead: false,
      createdAt: hoursAgo(1),
      readAt: null,
    },
    {
      id: 'ntf-exec-2',
      role: 'Executor',
      category: 'Verification',
      priority: 'High',
      title: 'Yêu cầu bổ sung tài liệu cho hồ sơ HS-2026-002',
      summary: 'Thẩm định viên đề nghị bổ sung bản sao công chứng trích lục khai tử rõ nét hơn.',
      content: 'Hồ sơ HS-2026-002 được trả về trạng thái Yêu cầu bổ sung. Lý do: Trang 2 của giấy chứng tử bị mờ số đăng ký hộ tịch. Vui lòng tải lên bản quét độ phân giải cao để tiếp tục xét duyệt.',
      referenceCode: 'HS-2026-002',
      targetUrl: '/executor/pending',
      isRead: false,
      createdAt: hoursAgo(5),
      readAt: null,
    },
    {
      id: 'ntf-exec-3',
      role: 'Executor',
      category: 'Verification',
      priority: 'Normal',
      title: 'Hồ sơ HS-2026-003 đã được thẩm định pháp lý phê duyệt',
      summary: 'Người xác minh pháp lý đã ký xác nhận điện tử cấp phép mở khóa kho lưu trữ.',
      content: 'Hồ sơ HS-2026-003 của chủ sở hữu Lê Hoàng Nam đã được phê duyệt hợp lệ. Kho lưu trữ đã sẵn sàng cho bước bàn giao tài sản tới các người thụ hưởng đã chỉ định.',
      referenceCode: 'HS-2026-003',
      targetUrl: '/executor/approved',
      isRead: true,
      createdAt: hoursAgo(28),
      readAt: hoursAgo(24),
    },
    {
      id: 'ntf-exec-4',
      role: 'Executor',
      category: 'Handover',
      priority: 'Normal',
      title: 'Hoàn tất bàn giao hồ sơ HS-2025-089',
      summary: 'Toàn bộ người thụ hưởng của hồ sơ HS-2025-089 đã xác nhận nhận tài sản.',
      content: 'Quy trình bàn giao đối với hồ sơ HS-2025-089 đã khép lại thành công. Biên nhận bàn giao điện tử đã được lưu trữ trong mục Lịch sử hoàn tất.',
      referenceCode: 'HS-2025-089',
      targetUrl: '/executor/history',
      isRead: true,
      createdAt: hoursAgo(120),
      readAt: hoursAgo(110),
    },

    // LegalVerifier
    {
      id: 'ntf-ver-1',
      role: 'LegalVerifier',
      category: 'Verification',
      priority: 'Critical',
      title: 'Hồ sơ HS-2026-004 mới nộp chờ thẩm định',
      summary: 'Người thi hành Trần Thi Hành vừa gửi yêu cầu xác minh giấy chứng tử và tờ khai nhân thân.',
      content: 'Hồ sơ HS-2026-004 đang nằm trong hàng đợi chờ thẩm định pháp lý. Bao gồm 01 giấy chứng tử (PDF) và 01 văn bản ủy quyền thi hành di chúc số. Vui lòng kiểm tra tính hợp lệ và thực hiện ký xác nhận điện tử.',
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
      content: 'Người thi hành đã tải lên bản quét mới cho hồ sơ HS-2026-002 theo yêu cầu bổ sung trước đó. Hồ sơ sẵn sàng để thẩm định lại và ra quyết định phê duyệt hoặc từ chối.',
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
      content: 'Cổng xác thực chữ ký điện tử ghi nhận chứng thư số của bạn đang hoạt động bình thường và đủ điều kiện ký duyệt mở khóa kho lưu trữ di sản.',
      referenceCode: 'SIG-2026-011',
      targetUrl: '/verifier/approved',
      isRead: true,
      createdAt: hoursAgo(96),
      readAt: hoursAgo(90),
    },

    // Beneficiary
    {
      id: 'ntf-ben-1',
      role: 'Beneficiary',
      category: 'Asset',
      priority: 'High',
      title: 'Bạn có tài sản số mới được mở quyền bàn giao',
      summary: 'Hồ sơ HS-2026-003 đã được thẩm định pháp lý duyệt và bắt đầu bàn giao 02 tài sản.',
      content: 'Người thi hành đã hoàn tất thủ tục pháp lý cho hồ sơ HS-2026-003. Bạn cần hoàn tất bước xác thực danh tính OTP/KYC trong mục Tài sản được hưởng để giải mã và tải tài liệu bàn giao.',
      referenceCode: 'HS-2026-003',
      targetUrl: '/beneficiary/assets',
      isRead: false,
      createdAt: hoursAgo(3),
      readAt: null,
    },
    {
      id: 'ntf-ben-2',
      role: 'Beneficiary',
      category: 'Handover',
      priority: 'Normal',
      title: 'Nhắc nhở xác nhận biên nhận bàn giao BN-2026-014',
      summary: 'Vui lòng xác nhận đã nhận đủ khóa truy cập để đóng hồ sơ bàn giao tài sản.',
      content: 'Sau khi tải xuống tài liệu và kiểm tra thông tin truy cập tài sản số trong hồ sơ BN-2026-014, hãy nhấn xác nhận đã nhận bàn giao để hoàn tất lưu trữ biên nhận.',
      referenceCode: 'BN-2026-014',
      targetUrl: '/beneficiary/receipts',
      isRead: false,
      createdAt: hoursAgo(18),
      readAt: null,
    },
    {
      id: 'ntf-ben-3',
      role: 'Beneficiary',
      category: 'Asset',
      priority: 'Normal',
      title: 'Biên nhận bàn giao tài sản BN-2025-072 đã lưu trữ',
      summary: 'Hồ sơ nhận thừa kế tài khoản lưu trữ đám mây đã hoàn tất và đóng sổ.',
      content: 'Hệ thống đã ghi nhận xác nhận hoàn tất bàn giao của bạn đối với mã biên nhận BN-2025-072. Bạn có thể xem lại biên nhận bất kỳ lúc nào.',
      referenceCode: 'BN-2025-072',
      targetUrl: '/beneficiary/receipts',
      isRead: true,
      createdAt: hoursAgo(140),
      readAt: hoursAgo(135),
    },

    // Admin
    {
      id: 'ntf-adm-1',
      role: 'Admin',
      category: 'Security',
      priority: 'Critical',
      title: 'Cảnh báo nhiều lần đăng nhập sai liên tiếp',
      summary: 'Phát hiện 05 lần nhập sai mật khẩu từ IP lạ tới tài khoản locked@example.com.',
      content: 'Hệ thống giám sát bảo mật đã tự động tạm khóa phiên truy cập đáng ngờ vào tài khoản locked@example.com và ghi nhận vào nhật ký kiểm toán. Quản trị viên nên rà soát trạng thái tài khoản và nhật ký bảo mật.',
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
      summary: 'Tài khoản người dùng mới vừa hoàn tất đăng ký và được gán vai trò mặc định.',
      content: 'Vui lòng kiểm tra danh sách người dùng và phân quyền RBAC nếu tài khoản cần cấp thêm vai trò Người thi hành hoặc Người thẩm định pháp lý.',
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
      content: 'Tất cả quy trình kiểm tra định kỳ còn sống, xác minh pháp lý và dịch vụ lưu trữ khóa mã hóa đang vận hành bình thường, không phát sinh lỗi đồng bộ.',
      referenceCode: 'RPT-2026-W48',
      targetUrl: '/admin/handovers',
      isRead: true,
      createdAt: hoursAgo(48),
      readAt: hoursAgo(40),
    },
  ]
}

function seed() {
  const base = { password: DEMO_PASSWORD, status: 'Active', phone: null, identityNumber: null, twoFactorEnabled: false }
  return {
    version: VERSION,
    nextUserId: 7,
    users: [
      { ...base, userId: 1, fullName: 'Nguyễn Văn Chủ', email: 'owner@example.com', roles: ['Owner'], twoFactorEnabled: true },
      { ...base, userId: 2, fullName: 'Trần Thi Hành', email: 'executor@example.com', roles: ['Executor'] },
      { ...base, userId: 3, fullName: 'Lê Thẩm Định', email: 'verifier@example.com', roles: ['LegalVerifier'] },
      { ...base, userId: 4, fullName: 'Phạm Thụ Hưởng', email: 'beneficiary@example.com', roles: ['Beneficiary'] },
      { ...base, userId: 5, fullName: 'Quản Trị Viên', email: 'admin@example.com', roles: ['Admin'] },
      { ...base, userId: 6, fullName: 'Đa Vai Trò', email: 'multi@example.com', roles: ['Owner', 'Executor'] },
      { ...base, userId: 99, fullName: 'Tài Khoản Khóa', email: 'locked@example.com', roles: ['Owner'], status: 'Locked' },
    ],
    notifications: seedNotifications(),
    // token → userId
    accessTokens: {},
    refreshTokens: {},
    // challengeId → { type, userId | pending registration, expiresAt }
    challenges: {},
    // email → resetToken
    resetTokens: {},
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
