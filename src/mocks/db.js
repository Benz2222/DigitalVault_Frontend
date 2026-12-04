// "Database" giả cho MSW (test msw/node và khi bật VITE_USE_MOCK=true): người dùng theo hợp đồng BE /api/v1
// + dữ liệu thông báo mô phỏng. Lưu trong localStorage để giữ trạng thái sau F5. Không dùng cho BE thật.
const STORAGE_KEY = 'aeterna.mock.db'
// 7: đồng bộ schema Người thụ hưởng (grantId/caseId/documentId dạng số, secret object, designations) theo Swagger BE thật.
// 6: gộp dữ liệu Người thụ hưởng lên nền Owner/Executor/Legal mới nhất; cũ hơn → seed lại.
// 5: thống nhất store Owner qua ownerDb.js và làm mới dữ liệu phiên mẫu.
// 4: thêm phiên mock và verifier mật khẩu; không tải lại model credentials cũ.
// 3: gộp dữ liệu người dùng /api/v1 (trường id) với thông báo; cũ hơn → seed lại.
const VERSION = 7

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

function buildSvgCertificateContent(title, code) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="520" viewBox="0 0 840 520">
  <rect width="840" height="520" fill="#f8fafc"/>
  <rect x="24" y="24" width="792" height="472" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  <rect x="44" y="44" width="752" height="64" rx="10" fill="#0f172a"/>
  <text x="72" y="84" fill="#ffffff" font-family="Arial, sans-serif" font-size="22" font-weight="700">CHỨNG NHẬN PHÂN BỔ DI SẢN SỐ • AETERNAVAULT</text>
  <text x="72" y="156" fill="#475569" font-family="Arial, sans-serif" font-size="16" font-weight="600">MÃ HỒ SƠ: ${code}</text>
  <text x="72" y="198" fill="#0f172a" font-family="Arial, sans-serif" font-size="24" font-weight="700">${title}</text>
  <line x1="72" y1="228" x2="768" y2="228" stroke="#e2e8f0" stroke-width="2"/>
  <text x="72" y="272" fill="#334155" font-family="Arial, sans-serif" font-size="17">Người thụ hưởng chỉ định: Phạm Thụ Hưởng (60%)</text>
  <text x="72" y="308" fill="#334155" font-family="Arial, sans-serif" font-size="17">Trạng thái pháp lý: Đã thẩm định hợp lệ &amp; mở khóa bàn giao</text>
  <text x="72" y="344" fill="#334155" font-family="Arial, sans-serif" font-size="17">Cơ chế bảo vệ: Xác thực OTP bước 2 &amp; Nhật ký kiểm toán bất biến</text>
  <rect x="72" y="388" width="260" height="68" rx="10" fill="#f0fdf4" stroke="#86efac"/>
  <text x="94" y="428" fill="#15803d" font-family="Arial, sans-serif" font-size="18" font-weight="700">ĐÃ PHÊ DUYỆT BÀN GIAO</text>
</svg>`
}

function seedBeneficiaryGrants() {
  return [
    {
      grantId: 101,
      assetId: 1001,
      beneficiaryUserId: 4,
      beneficiaryName: 'Phạm Thụ Hưởng',
      vaultId: 10,
      vaultName: 'Kho di sản Gia đình Nguyễn',
      vaultStatus: 'Released',
      ownerName: 'Nguyễn Minh Khang',
      caseId: 301,
      caseNumber: 'HS-2026-003',
      requestStatus: 'In_Progress',
      status: 'In_Progress',
      assetName: 'Danh mục Ví lạnh Bitcoin & Khóa khôi phục',
      category: 'Cryptocurrency',
      description: 'Tài liệu hướng dẫn truy cập ví lưu trữ lạnh kèm cụm từ khôi phục được chia sẻ theo tỷ lệ 60%.',
      percentage: 60,
      grantedAt: hoursAgo(3),
      receivedAt: null,
      receiptId: null,
      receiptCode: 'BN-2026-014',
      receiptNote: null,
      assetHandoverInstructions:
        '1. Kiểm tra thiết bị phần cứng Ledger Nano X đặt trong két sắt gia đình tại TP.HCM.\n' +
        '2. Khôi phục ví theo cụm từ bí mật 12 từ được mở khóa sau bước xác thực danh tính OTP.\n' +
        '3. Sau khi tải tài liệu và đối chiếu xong, truy cập mục Biên nhận để xác nhận hoàn tất bàn giao.',
      vaultHandoverInstructions:
        'Ưu tiên chuyển tài sản số sang ví cá nhân an toàn trong vòng 30 ngày kể từ ngày mở khóa kho di sản.',
      secret: {
        'Mã PIN thiết bị phần cứng': '849201',
        'Cụm từ khôi phục ví (12 từ chuẩn BIP39)':
          'amber orbit velvet bridge canyon lunar silent timber harbor crystal meadow echo',
      },
      documents: [
        {
          id: 501,
          assetId: 1001,
          fileName: 'Huong-dan-mo-vi-va-chuyen-tai-san.txt',
          documentType: 'OwnershipProof',
          contentType: 'text/plain',
          sizeBytes: 1840,
          sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
          uploadedAt: hoursAgo(200),
          contentText:
            'BIÊN BẢN HƯỚNG DẪN TIẾP NHẬN TÀI SẢN SỐ\n' +
            'Chủ sở hữu: Nguyễn Minh Khang\n' +
            'Người thụ hưởng chỉ định: Phạm Thụ Hưởng (60%)\n\n' +
            'Quy trình tiếp nhận:\n' +
            '- Xác nhận đúng mã PIN và cụm từ khôi phục đã bàn giao.\n' +
            '- Chuyển phần tài sản thuộc quyền thụ hưởng về ví cá nhân an toàn trong vòng 30 ngày.\n' +
            '- Liên hệ Người thi hành Trần Thi Hành nếu cần hỗ trợ thủ tục chứng thực.',
        },
        {
          id: 502,
          assetId: 1001,
          fileName: 'Chung-nhan-phan-bo-di-san-HS-2026-003.svg',
          documentType: 'Will',
          contentType: 'image/svg+xml',
          sizeBytes: 2450,
          sha256: '4f3c2b1a8e7d6c5b4a3f2e1d0c9b8a7f6e5d4c3b2a1f0e9d8c7b6a5f4e3d2c1b',
          uploadedAt: hoursAgo(120),
          contentText: buildSvgCertificateContent('Danh mục Ví lạnh Bitcoin (60%)', 'HS-2026-003'),
        },
      ],
      timeline: [
        {
          historyId: 1,
          fromStatus: null,
          toStatus: 'Draft',
          action: 'Created',
          actorRole: 'System',
          actorName: 'Hệ thống kiểm tra định kỳ',
          reason: 'Chủ sở hữu không phản hồi điểm danh quá thời gian ân hạn; hồ sơ HS-2026-003 được kích hoạt.',
          occurredAt: hoursAgo(48),
        },
        {
          historyId: 2,
          fromStatus: 'Draft',
          toStatus: 'Pending_Legal',
          action: 'Submitted',
          actorRole: 'Executor',
          actorName: 'Trần Thi Hành',
          reason: 'Đã tải lên trích lục giấy chứng tử và chứng thư ủy quyền để kiểm tra hợp lệ.',
          occurredAt: hoursAgo(36),
        },
        {
          historyId: 3,
          fromStatus: 'Pending_Legal',
          toStatus: 'Approved',
          action: 'LegalApproved',
          actorRole: 'LegalVerifier',
          actorName: 'Lê Thẩm Định',
          reason: 'Tài liệu pháp lý hợp lệ, cấp phép giải mã các phần phân bổ cho người thụ hưởng.',
          occurredAt: hoursAgo(28),
        },
        {
          historyId: 4,
          fromStatus: 'Approved',
          toStatus: 'In_Progress',
          action: 'ReleaseGrants',
          actorRole: 'System',
          actorName: 'Hệ thống bàn giao bảo mật',
          reason: 'Quyền tiếp nhận tài sản đã mở khóa và đang chờ người thụ hưởng xác nhận biên nhận.',
          occurredAt: hoursAgo(3),
        },
      ],
    },
    {
      grantId: 102,
      assetId: 1002,
      beneficiaryUserId: 4,
      beneficiaryName: 'Phạm Thụ Hưởng',
      vaultId: 10,
      vaultName: 'Kho di sản Gia đình Nguyễn',
      vaultStatus: 'Released',
      ownerName: 'Nguyễn Minh Khang',
      caseId: 301,
      caseNumber: 'HS-2026-003',
      requestStatus: 'In_Progress',
      status: 'In_Progress',
      assetName: 'Hồ sơ Sở hữu Cổ phần & Tài khoản Chứng khoán',
      category: 'Document',
      description: 'Giấy chứng nhận sở hữu cổ phần ưu đãi và thư ủy quyền tiếp nhận quyền lợi cổ đông.',
      percentage: 100,
      grantedAt: hoursAgo(3),
      receivedAt: null,
      receiptId: null,
      receiptCode: 'BN-2026-015',
      receiptNote: null,
      assetHandoverInstructions:
        '1. Tải bản sao giấy chứng nhận sở hữu cổ phần và văn bản xác nhận của công chứng viên.\n' +
        '2. Liên hệ bộ phận quan hệ cổ đông theo hướng dẫn đính kèm để cập nhật quyền sở hữu.\n' +
        '3. Xác nhận đã nhận bàn giao tại mục Biên nhận để hoàn tất hồ sơ HS-2026-003.',
      vaultHandoverInstructions:
        'Ưu tiên chuyển tài sản số sang ví cá nhân an toàn trong vòng 30 ngày kể từ ngày mở khóa kho di sản.',
      secret: {
        'Số tài khoản lưu ký chứng khoán': '009C-774920-VN',
      },
      documents: [
        {
          id: 503,
          assetId: 1002,
          fileName: 'Giay-chung-nhan-co-phan-va-uy-quyen.txt',
          documentType: 'OwnershipProof',
          contentType: 'text/plain',
          sizeBytes: 3260,
          sha256: '9b74c9897bac770ffc029102a200c5de11aa22bb33cc44dd55ee66ff77889900',
          uploadedAt: hoursAgo(300),
          contentText:
            'THƯ ỦY QUYỀN TIẾP NHẬN QUYỀN LỢI CỔ ĐÔNG\n' +
            'Mã hồ sơ: HS-2026-003\n' +
            'Người thụ hưởng: Phạm Thụ Hưởng (100%)\n\n' +
            'Nội dung: Bàn giao toàn bộ hồ sơ xác nhận sở hữu cổ phần ưu đãi và quyền tiếp nhận cổ tức định kỳ theo di chúc số đã được thẩm định.',
        },
      ],
      timeline: [
        {
          historyId: 1,
          fromStatus: null,
          toStatus: 'Draft',
          action: 'Created',
          actorRole: 'System',
          actorName: 'Hệ thống kiểm tra định kỳ',
          reason: 'Hồ sơ HS-2026-003 được mở quyền xử lý bàn giao.',
          occurredAt: hoursAgo(48),
        },
        {
          historyId: 2,
          fromStatus: 'Draft',
          toStatus: 'Pending_Legal',
          action: 'Submitted',
          actorRole: 'Executor',
          actorName: 'Trần Thi Hành',
          reason: 'Hoàn tất bổ sung văn bản công chứng di chúc.',
          occurredAt: hoursAgo(36),
        },
        {
          historyId: 3,
          fromStatus: 'Pending_Legal',
          toStatus: 'Approved',
          action: 'LegalApproved',
          actorRole: 'LegalVerifier',
          actorName: 'Lê Thẩm Định',
          reason: 'Đã ký xác nhận điện tử cho phép bàn giao tài sản tài chính.',
          occurredAt: hoursAgo(28),
        },
        {
          historyId: 4,
          fromStatus: 'Approved',
          toStatus: 'In_Progress',
          action: 'ReleaseGrants',
          actorRole: 'System',
          actorName: 'Hệ thống bàn giao bảo mật',
          reason: 'Đang chờ người thụ hưởng xác nhận nhận bàn giao biên nhận.',
          occurredAt: hoursAgo(3),
        },
      ],
    },
    {
      grantId: 201,
      assetId: 2001,
      beneficiaryUserId: 4,
      beneficiaryName: 'Phạm Thụ Hưởng',
      vaultId: 20,
      vaultName: 'Kho Tài liệu Lưu trữ Đám mây',
      vaultStatus: 'Closed',
      ownerName: 'Nguyễn Văn An',
      caseId: 272,
      caseNumber: 'HS-2025-072',
      requestStatus: 'Completed',
      status: 'Received',
      assetName: 'Tài khoản Lưu trữ Gia phả & Ảnh Gia đình',
      category: 'CloudStorage',
      description: 'Tài khoản quản trị album ảnh kỷ niệm gia đình 2005–2025 và bản số hóa gia phả dòng họ.',
      percentage: 100,
      grantedAt: hoursAgo(240),
      receivedAt: hoursAgo(140),
      receiptId: 72,
      receiptCode: 'BN-2025-072',
      receiptNote: 'Đã đăng nhập thành công, đổi mật khẩu quản trị và sao lưu toàn bộ dữ liệu gia phả.',
      assetHandoverInstructions:
        'Đăng nhập tài khoản lưu trữ bằng khóa khôi phục dự phòng và sao chép toàn bộ thư mục ảnh sang ổ cứng gia đình.',
      vaultHandoverInstructions: null,
      secret: {
        'Email quản trị lưu trữ đám mây': 'family-archive@aeterna-vault.vn',
      },
      documents: [
        {
          id: 504,
          assetId: 2001,
          fileName: 'Danh-muc-thu-muc-gia-pha.txt',
          documentType: 'Other',
          contentType: 'text/plain',
          sizeBytes: 1290,
          sha256: '1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef',
          uploadedAt: hoursAgo(260),
          contentText:
            'DANH MỤC TÀI LIỆU GIA PHẢ\n' +
            '1. Album anh ky niem gia dinh 2005-2025\n' +
            '2. Gia pha dong ho Nguyen (ban so hoa PDF)\n' +
            '3. Video le mung tho 2024',
        },
      ],
      timeline: [
        {
          historyId: 10,
          fromStatus: null,
          toStatus: 'Draft',
          action: 'Created',
          actorRole: 'System',
          actorName: 'Hệ thống kiểm tra định kỳ',
          reason: 'Kích hoạt bàn giao hồ sơ HS-2025-072.',
          occurredAt: hoursAgo(290),
        },
        {
          historyId: 11,
          fromStatus: 'Draft',
          toStatus: 'Pending_Legal',
          action: 'Submitted',
          actorRole: 'Executor',
          actorName: 'Trần Thi Hành',
          reason: 'Nộp đầy đủ chứng từ xác minh.',
          occurredAt: hoursAgo(265),
        },
        {
          historyId: 12,
          fromStatus: 'Pending_Legal',
          toStatus: 'Approved',
          action: 'LegalApproved',
          actorRole: 'LegalVerifier',
          actorName: 'Lê Thẩm Định',
          reason: 'Phê duyệt mở khóa tài khoản lưu trữ đám mây.',
          occurredAt: hoursAgo(250),
        },
        {
          historyId: 13,
          fromStatus: 'In_Progress',
          toStatus: 'Completed',
          action: 'Completed',
          actorRole: 'Beneficiary',
          actorName: 'Phạm Thụ Hưởng',
          reason: 'Người thụ hưởng đã xác nhận nhận bàn giao BN-2025-072; hồ sơ được đóng sổ.',
          occurredAt: hoursAgo(140),
        },
      ],
    },
    // Bản ghi thuộc hồ sơ chưa mở khóa hoặc người thụ hưởng khác (kiểm tra BR-24).
    {
      grantId: 888,
      assetId: 8880,
      beneficiaryUserId: 4,
      beneficiaryName: 'Phạm Thụ Hưởng',
      vaultId: 30,
      vaultName: 'Kho Dự phòng Chờ thẩm định',
      vaultStatus: 'UnderHandover',
      ownerName: 'Nguyễn Minh Khang',
      caseId: 309,
      caseNumber: 'HS-2026-009',
      requestStatus: 'Pending_Legal',
      status: 'WaitingUnlock',
      assetName: 'Kho lưu trữ dự phòng chưa phê duyệt',
      category: 'Other',
      description: 'Đang chờ thẩm định pháp lý.',
      percentage: 50,
      grantedAt: null,
      receivedAt: null,
      receiptId: null,
      receiptCode: 'BN-2026-099',
      receiptNote: null,
      assetHandoverInstructions: null,
      vaultHandoverInstructions: null,
      secret: {},
      documents: [],
      timeline: [],
    },
    {
      grantId: 999,
      assetId: 9990,
      beneficiaryUserId: 999,
      beneficiaryName: 'Người Thụ Hưởng Khác',
      vaultId: 99,
      vaultName: 'Kho riêng tư khác',
      vaultStatus: 'Released',
      ownerName: 'Chủ Kho Khác',
      caseId: 999,
      caseNumber: 'HS-OTHER-999',
      requestStatus: 'In_Progress',
      status: 'In_Progress',
      assetName: 'Tài sản của người thụ hưởng khác',
      category: 'Other',
      description: 'Không thuộc người dùng hiện tại.',
      percentage: 100,
      grantedAt: hoursAgo(5),
      receivedAt: null,
      receiptId: null,
      receiptCode: 'BN-OTHER-999',
      receiptNote: null,
      assetHandoverInstructions: 'Bảo mật riêng tư.',
      vaultHandoverInstructions: null,
      secret: { 'Bí mật riêng': 'TOP-SECRET-OTHER' },
      documents: [],
      timeline: [],
    },
  ]
}

function seed() {
  const base = { password: DEMO_PASSWORD, status: 'Active', emailVerified: true, twoFactorMethod: null }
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
    beneficiaryGrants: seedBeneficiaryGrants(),
    // userId -> { challengeId, expiresAt }
    stepUpChallenges: {},
    // userId -> { verifiedAt, expiresAt } (hiệu lực 15 phút theo BR-25)
    stepUpSessions: {},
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
      if (
        saved?.version === VERSION &&
        Array.isArray(saved.beneficiaryGrants) &&
        saved.stepUpChallenges &&
        saved.stepUpSessions
      ) {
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
