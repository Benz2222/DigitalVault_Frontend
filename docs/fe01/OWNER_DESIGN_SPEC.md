> **CURRENT CHECKPOINT · 03/12/2026:** Owner design/implementation được duyệt tại attachment04942e70. Đang làm trên `feature/owner-portal`, base `dfa7af6`, không commit/push/merge/PR. Source đã được triển khai; xem [OWNER_PROGRESS](OWNER_PROGRESS.md) và [OWNER_VERIFICATION_REPORT](OWNER_VERIFICATION_REPORT.md) cho trạng thái thực tế. Shared Notifications chưa tích hợp; Backend thật chưa xác minh. Các bước/gate dưới đây là đặc tả, không tự chứng minh đã hoàn thành.

# AeternaVault — Owner Design Specification

**APPROVED DESIGN · OWNER-ONLY.** Premium Secure Fintech và prototype16views là hướng đã duyệt; chỉ các capability thuộc scope được triển khai. Xem OWNER_PROGRESS cho các phần đã kiểm chứng và phần còn phụ thuộc.

## Intent và giới hạn

Giúp Owner chuẩn bị di sản có cấu trúc: tạo kho → hồ sơ tài sản → phân bổ đủ và đúng người → chỉ định Executor → duy trì Proof of Life → theo dõi/dừng hồ sơ khi có quyền. Riêng tư phải thể hiện bằng dữ liệu được phép, masked fields và giải thích quyền, không bằng claims “đã mã hóa” chưa được kiểm chứng.

Không tạo bất cứ workspace Beneficiary/Executor/Verifier/Admin. Owner quản lý người thụ hưởng và Executor khác với vận hành các cổng của họ. Owner không approve pháp lý, tạo grant, nộp giấy chứng tử hoặc đọc hội thoại Executor–Verifier.

## Hướng thiết kế đã chọn và cách cô lập

Giữ AeternaVault, tiếng Việt, Inter/system fallback, Lucide. Navy `#0B1220`, Slate `#1E293B`, Gold `#C8A96B`, Cloud `#F8FAFC`. Sidebar dark, workspace light; nút chính Navy, Gold chỉ nhấn hành động life check/marker. Gold dùng chữ Navy, không trắng. Body 14–16px, secondary 13px; không dashboard biểu đồ giả hoặc card trang trí không có tác vụ.

Approaches: (1) hướng Navy/Gold đã được người dùng chọn; (2) sidebar sáng đen/trắng bị loại. Trong hướng 1, chọn theme **chỉ Owner**, không theme Owner+Beneficiary như draft cũ. Tokens scoped `.av-owner`, module CSS owner; modal qua body cần `.av-owner-modal`, không đặt theme lên `body`/`:root`. Shared components vẫn reusable với defaults hiện tại.

Reusable: TextField, AvModal, Alert, Logo, LoadingScreen, ProtectedRoute, PortalLayout. Chỉ thêm PageHeader/StatusBadge/Table/Pagination/ConfirmDialog/SecureField và các consumer cần; Stepper/FileUploader/Timeline thêm đúng phase. Không tạo form engine hoặc folder rỗng. PortalLayout nếu cần chỉ additive Owner class sau impact review; không rewrite shared auth/layout.

## Prototype active và coverage

**[Mở owner-prototype.html](prototype/owner-prototype.html)**, HTML độc lập, không dependency/server. Sidebar chỉ Owner; không còn nút đổi sang Beneficiary. 16 views để review đầy đủ phạm vi và phần audit/proposed:

| Nhóm | Views / hash prototype | Route production |
|---|---|---|
| Digital Vault | `#assets`, `#detail`, `#wizard` | existing `/owner/assets`; detail/new child PROPOSED |
| Vault management | `#vaults`, `#vault-detail` | child `/owner/assets/vaults` và `.../:vaultId` PROPOSED |
| People/assignment | `#beneficiaries`, `#executor` | existing Owner routes |
| Proof of Life | `#life` | existing `/owner/proof-of-life` |
| Documents | `#documents` | tab `/owner/assets?tab=documents` PROPOSED placement |
| Handover | `#handovers`, `#handover-detail` | existing list; child detail PROPOSED |
| Supporting | `#notifications`, `#security`, `#activity` | existing routes; activity Should proposal |
| Plans | `#plans` | audit state, không pricing UI |
| Overview | `#overview` | `/owner/overview` PROPOSED, không đổi home |

Hash prototype không đăng ký route vào App. Nav không thể vào workspace ngoài Owner. Banner riêng “Owner-only / Dữ liệu giả / Không kết nối backend” và state picker không nằm trong product UI cuối.

## Information architecture và wireframes

```text
Owner shell (giữ các mục sidebar hiện có)
Kho tài sản → Vault context / Quản lý kho
            → [Tài sản | Tài liệu pháp lý]
            → list/search/filter → detail → edit / allocations
            → wizard → review metadata → create → phân bổ
Người thụ hưởng → matrix asset × account × percentage
Người thi hành → eligible nomination / assignment / instructions
Hồ sơ bàn giao → Owner list → detail/timeline → halt có step-up nếu hợp lệ
Gói dịch vụ → audit scope only
Điểm danh sự sống → status / server dates / confirm / config
Nhật ký hoạt động → my activity / vault access (Should)
Cài đặt bảo mật → server status / contract-gated forms
Thông báo → list/detail/read → recheck permission tại trang đích
Tổng quan → proposed, không đổi Owner landing
```

```text
Digital Vault desktop
┌ sidebar Navy ───┬ breadcrumb / Owner context ──────────────────┐
│ Tài sản         │ Kho hiện tại [Draft]           [Quản lý kho] │
│ Người hưởng     │ [Tài sản | Tài liệu pháp lý]                  │
│ Người thi hành  │ Kho tài sản                     [+ Thêm]    │
│ Hồ sơ bàn giao  │ Search / loại / trạng thái                    │
│ ...             │ metadata masked | phân bổ | status | detail  │
└─────────────────┴──────────────────────────────────────────────┘

Owner case detail
┌ header / trạng thái server ───────────────── [Dừng nếu có quyền]┐
│ timeline Owner-safe                   │ step-up/điều kiện halt │
│ tài sản metadata được phép            │ không legal approval   │
└───────────────────────────────────────┴────────────────────────┘
```

Mobile 360/390: sidebar drawer inert khi đóng, Escape/overlay close/return focus; một cột; list rows label/value hoặc table scroll chỉ trong container; filter/search không biến mất. Wizard gọn “Bước n/4” trong implementation; prototype giữ rail4labels ngắn để review. 768/1024/1440 kiểm từng view, không kết luận từ một trang.

## Quyết định nghiệp vụ có nguồn và UI đề xuất

### Vault và asset

VAULT-01/02 trong workbook thêm yêu cầu Must chưa có trong draft cũ. Vault context là cấp đầu tiên vì API assets/allocations/executor/documents đều cần vaultId. Giữ `/owner/assets` làm entry, không đổi auth redirect. Vault list/detail child route đề xuất; readiness cần checklist thật: asset Active, 100% allocations, beneficiaries Active, executor theo policy. Soft delete theo điều kiện server, không permanent-delete.

List/detail chỉ safe metadata/hasSecret/masked identifier. Secret không fetch sẵn: endpoint step-up có trong blueprint nhưng Owner challenge lifecycle còn thiếu, nên prototype không hiển thị secret thật; implementation chia capability riêng sau contract. Form metadata đi trước, secret fields chính thức theo category/schema chưa đủ source phải chốt. AES-256-GCM là thiết kế server, không frontend tự tạo cryptography.

### Beneficiary Management bên trong Owner

Đề xuất theo BENOWN-01 mới nhất: email tài khoản Active → chọn asset hoặc cả kho → tỷ lệ → rà soát → xác nhận allocation. Danh sách người thụ hưởng được suy ra từ allocations Active. Không bước tạo người dùng/mời riêng, không sửa profile user khác. Update percentage/version hoặc gỡ toàn bộ quan hệ trong vault là hai thao tác khác nhau, đều confirm khi ảnh hưởng quyền.

Phân bổ nhiều người, tổng≤100%, hai chữ số thập phân; client dùng integer hundredths hỗ trợ UX, Backend vẫn bảo đảm transaction/concurrency. Readiness =100%, không nhầm với “đã cấp quyền”. Đây là cách diễn giải đề xuất cho yêu cầu thêm/cập nhật người thụ hưởng của bạn; cần duyệt DEC-01 trước implementation mutation tương ứng.

### Executor và instructions

Danh sách eligible do Backend lọc, chỉ userId/fullName/organization; nominate tạo Pending, không Active ngay. Thu hồi ở vault Active do Backend xử lý replacement, UI không random. Không có checkbox cho “đọc bí mật” hoặc quyền tùy ý chưa có trong contract. Instructions cấp vault/asset là Should từ EXE-2A, server mã hóa; preview không log/storage.

### Proof of Life

Ưu tiên một hành động “Tôi vẫn đang hoạt động”, status banner + lastConfirmedAt/nextDueAt/deadline/timezone. Mặc định blueprint 90+30, không hardcode limits. Config review hiển thị thay đổi chu kỳ/grace và tác động, response server quyết định dates. Warning/Triggered không có nghĩa deceased/Released. Client countdown không trigger case hoặc unlock. History nếu không có event endpoint thì không bịa lịch sử.

### Owner handover

List cases theo Owner vault và timeline safe. **Bổ sung halt** từ HANDOVER-03: chỉ trước Approved, step-up OTP, confirm; server có thể trả409 nếu Approved trong lúc dialog mở. Các trạng thái mock trong allowlist hiện dùng Pending_Executor/Draft/Pending_Legal/Additional_Info; final policy phải theo contract/state machine. Approved/In_Progress/Completed/Cancelled không có nút Owner halt. Không gọi Admin cancel thay thế.

Chưa có full Owner case detail DTO/step-up request/verify ở blueprint. Prototype có walkthrough MOCK_ONLY, không reuse login2FA hoặc endpoint Beneficiary. Không hiển thị death certificate/conversation/Verifier identity ngoài quyền.

### Documents và supporting

Documents đề xuất tab Assets, asset context bắt buộc, upload rules từ blueprint PDF/PNG/JPEG/TXT≤10MB; Will/OwnershipProof/Other. Client extension/size không thay magic bytes/malware/hash phía server. Prototype không đọc bytes hoặc upload, chỉ metadata; không fake “encrypted successfully”.

Notifications Owner list/detail/read, REST; deeplink re-fetch auth/ownership/state. Security status từ API, password/2FA/session UI tương ứng Should/Could; shared auth discrepancy và race giữ gate riêng. Activity hai nguồn my activity/vault access, không lẫn “hành động của tôi” với “người khác truy cập kho của tôi”. Plans chỉ audit. Overview chỉ proposed, số liệu mock có nhãn, không readiness/security score tự suy diễn.

## Prototype interaction và giới hạn

Có navigation16views, UIstate picker, assetsearch/filter/wizardmemory, matrix allocations/email/self/active/percentage validation+confirm, executor nomination/revoke review, lifefixture/configconfirm, handover OTPdemo/halt trướcApproved, filemetadata validation, notificationread/detail, activityfilter, securitydesign forms không submit, vaultreadiness blocker.

Vault create của prototype là thay tên/status một dataset, không mock backend vault CRUD hoàn chỉnh. Điều này được ghi ngay dialog. Chỉnh sửa/delete/upload/download/activation thật không được tuyên bố đã hoàn tất từ prototype. Các form contract-gated chỉ thể hiện layout/impact; không có request/token/storage thật. Các banner kỹ thuật dành review sẽ chuyển thành product copy ngắn trong implementation, chi tiết contract nằm tài liệu.

## Component/file seams và phối hợp team

Owner pages/components/hooks/styles trong owner modules khi có consumer. Service dùng axiosClient hiện có; MSW Owner handler entry và fixtures memory; không thêm fields assets/documents vào auth db localStorage. `ownerPages.jsx` export pages và child routes; App lookup additive đúng Owner. `portals.js` không đổi role exports/home; chỉ route/nav đã duyệt. Không có beneficiaryPages, beneficiaryAccessApi, identityApi hoặc styles/beneficiary trong kế hoạch mới.

Shared changes phải được đánh giá impact trước, defaults bốn portal khác không đổi. AvModal additive theme class/unique ID nếu cần; không toàn cục. Planned endpoint prefix/api/v1 và auth DTO conflict chưa giải quyết: không đổi base env để vô tình làm hỏng auth. Xem OWNER_API_CONTRACT.

## Review, acceptance và approval

Owner inventory mô tả goal/actions/data/states/mobile/permission/acceptance từng view; backlog tasks có Requirement/Priority/Dependency/Screen/API/Acceptance/Verification. Plan10phase theo yêu cầu mới, TDD cho logic quan trọng, mô tả UI_COMPLETE/MOCK_VERIFIED/REAL_API_VERIFIED riêng.

Hiện chỉ design/prototype review. Baseline/lint/build/auth smoke cần bảo toàn theo report, security2RED vẫn OPEN. Source production không đổi. Không báo 9 Owner routes đã hết placeholder.

Cần duyệt gói Owner spec/prototype/plan, DEC-01 beneficiary flow, DEC-02 vaultchild routes, DEC-03 document tab; đồng thời xác nhận branch đề xuất `feature/owner-portal` trước source implementation. Không cần phê duyệt lại palette hoặc quyết định kỹ thuật nhỏ đã thống nhất. Shared auth remediation và optional promotions có gate riêng.
