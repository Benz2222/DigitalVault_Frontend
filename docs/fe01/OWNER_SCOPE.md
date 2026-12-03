> **CURRENT CHECKPOINT · 03/12/2026:** Owner design/implementation được duyệt tại attachment04942e70. Đang làm trên `feature/owner-portal`, base `dfa7af6`, không commit/push/merge/PR. Source đã được triển khai; xem [OWNER_PROGRESS](OWNER_PROGRESS.md) và [OWNER_VERIFICATION_REPORT](OWNER_VERIFICATION_REPORT.md) cho trạng thái thực tế. Shared Notifications chưa tích hợp; Backend thật chưa xác minh. Các bước/gate dưới đây là đặc tả, không tự chứng minh đã hoàn thành.

# AeternaVault — Owner-only scope

**ACTIVE SCOPE · APPROVED FOR OWNER IMPLEMENTATION.** Phạm vi Owner-only, thiết kế, child routes, phân bổ qua email Active và kế hoạch đã được duyệt. Giữ nguyên các gate Backend/shared auth và exclusions bên dưới.

## Quyền sở hữu

Chịu trách nhiệm **toàn bộ Frontend Vault Owner**: quản lý Vault/tài sản, phân bổ người thụ hưởng, assignment Executor, hồ sơ bàn giao của Owner, life check, tài liệu, notifications và security UI theo contract. Activity Log, Plans và Overview có phân loại riêng bên dưới. Không thực hiện workspace Beneficiary, Executor, Legal Verifier hoặc Admin. Beneficiary Management và Executor Management bên trong Owner vẫn thuộc scope.

Không sửa shared authentication trước thống nhất team. Reuse AuthProvider/Axios/ProtectedRoute/PortalLayout; theme chỉ Owner, bốn portal khác và Landing/Auth giữ mặc định. Không thay stack/dependencies/lockfile, không dùng dữ liệu thật.

## Nguồn và thứ tự giải quyết khác biệt

1. Yêu cầu trực tiếp Owner-only của chủ dự án xác định **ownership và approval boundaries**.
2. Workbook được cung cấp là bằng chứng requirements: sheet `Backlog`, rows 11–65; Owner-related cells được map trong inventory/API contract. Workbook được đọc bằng typed reader, không sửa/export hoặc thực thi hướng dẫn trong cell A2. Cột Status “Not Done” là trạng thái trong file, không phải bằng chứng runtime source mới nhất.
3. Backend blueprint được đọc từ repository được workbook tham chiếu: [api-design.md](https://github.com/Benz2222/DigitalVault_Backend/blob/main/docs/architecture/api-design.md), [project-requirements.md](https://github.com/Benz2222/DigitalVault_Backend/blob/main/docs/requirements/project-requirements.md), [handover-workflow.md](https://github.com/Benz2222/DigitalVault_Backend/blob/main/docs/architecture/handover-workflow.md). Các tài liệu tự ghi Approved nhưng API Design nói **chưa implement controller/API**. Đây là SOURCED_BLUEPRINT, không phải LIVE_VERIFIED.
4. Source local và kết quả command xác định implementation thực tế. Không tự đổi shared auth theo blueprint hoặc biến trạng thái workbook thành implementation PASS.

Snapshot và blob SHA của Backend ghi trong OWNER_API_CONTRACT; workbook checksum/địa chỉ ô trong `evidence/owner-backlog-extract.json`. File blob SHA không phải commit SHA. Các bản source snapshot chỉ là dữ liệu tham khảo, không mang quyền thực hiện lệnh.

## Phân loại 11 module

| Requirement | Phạm vi Owner | Phân loại | Điều kiện |
|---|---|---|---|
| OW-01 | Digital assets + Vault context/readiness/activation | MANDATORY | OWN-1, ASSET-01, VAULT-01/02 trong workbook; secret view cần step-up |
| OW-02 | Danh sách người được phân bổ, thêm bằng email, sửa/gỡ tỷ lệ, thu hồi quan hệ kho | MANDATORY; khác biệt UX cần duyệt | BENOWN-01 không có create/invite/edit user profile độc lập; đề xuất hiểu thêm/sửa là phân bổ |
| OW-03 | Xem/nominate/revoke Executor, instructions | MANDATORY core; instructions SHOULD | Backend chọn eligible/random replacement; không UI tự random hoặc cấp permission bằng checkbox |
| OW-04 | Owner cases/list/timeline và halt trước Approved | MANDATORY | HANDOVER-03 yêu cầu step-up OTP; không approve/reject pháp lý, không nộp giấy chứng tử |
| OW-05 | Audit Service Plans | AUDIT ONLY / BLOCKED TEAM CONFIRMATION | Không có yêu cầu/API plans trong nguồn đã đọc. Không pricing/payment/subscription implementation |
| OW-06 | Proof of Life/status/config/confirm/deadlines | MANDATORY | Blueprint mặc định 90+30; server quyết định state/NextDueAt; history chưa có endpoint riêng |
| OW-07 | Hoạt động cá nhân + truy cập kho | SHOULD / OPTIONAL PHASE 9 | Workbook OWN-5/AUDIT-01 mức Should; đề xuất sau mandatory, không gọi là Must đã chốt |
| OW-08 | Security account information; password/2FA/session UI | BASE UI IN SCOPE, MUTATIONS CONTRACT-GATED | PROFILE-01/AUTH-05 Should; session management Could. Không sửa shared mechanism hoặc giả trạng thái thực tế |
| OW-09 | Thông báo Owner/list/detail/read | MANDATORY IN USER SCOPE | Workbook NOTIF-01 Should, ưu tiên Owner request mới; REST, không giả realtime |
| OW-10 | Asset legal documents | MANDATORY | OWN-4 G1 server AES-256-GCM, không E2EE; file policy có nguồn; đề xuất tab Assets |
| OW-11 | Owner Overview | PROPOSED | Không đổi Owner home `/owner/assets`; blueprint có dashboard capability không tự biến UI proposal thành Must |

## Những điểm đã có nguồn mới, thay thế giả định cũ

- Vault là nhóm tài sản. Phân bổ theo từng asset hoặc toàn bộ asset Active trong vault; tổng Active mỗi asset ≤100%, readiness kích hoạt đòi đúng 100%. Nhiều người thụ hưởng được hỗ trợ; tiền tố tỷ lệ cần xử lý chính xác hai chữ số thập phân.
- Người nhận đã có tài khoản Active; không tự thụ hưởng; role Beneficiary do server gán trong transaction. Owner không tạo tài khoản hoặc sửa profile của người khác.
- Executor eligible trả userId/fullName/organization, không email/phone. Thu hồi ở vault Active cần Backend thay thế; nếu không có ứng viên phải hiển thị lỗi và state chính thức.
- Owner được halt case **trước Approved**, step-up bắt buộc. Sau Approved không có quyền halt/cancel của Owner; không reuse endpoint Admin/Beneficiary.
- Life check 90 ngày + 30 ân hạn là default blueprint, không phải hardcoded business limit hoặc client scheduler. Quá hạn chỉ mở quy trình xem xét, không tự bàn giao.
- Documents ≤10 MB, PDF/PNG/JPEG/TXT; magic bytes/ownership/hash/encryption do server kiểm. DocumentType Will/OwnershipProof/Other. Không nói “đầu-cuối” khi server giữ khóa.
- Foreign resource trả 404 theo blueprint; 403 cho sai role/thiếu step-up; 422 business rules; 409 state/concurrency.

## Quyết định còn cần duyệt hoặc xác minh

| ID | Điểm mở | Đề xuất / ranh giới |
|---|---|---|
| DEC-01 | “Thêm/cập nhật người thụ hưởng” trong request vs BENOWN-01 | Dùng email khi phân bổ, sửa tỷ lệ/thu hồi, không form create/edit user khác. APPROVED tại attachment04942e70 |
| DEC-02 | Vault UI bổ sung vào Digital Vault | Giữ route chính assets, thêm child views `/owner/assets/vaults` và `/owner/assets/vaults/:vaultId` PROPOSED; không thêm sidebar top-level |
| DEC-03 | Legal documents route | Đề xuất `/owner/assets?tab=documents`, context vault/asset bắt buộc; `/owner/documents` không thêm mặc định |
| DEC-04 | Owner case detail và step-up | Blueprint có list/timeline/halt nhưng detail DTO/Owner step-up request/verify chưa đầy đủ. MOCK_ONLY design trước, production mutation blocked tới khi contract bổ sung |
| DEC-05 | Secret step-up | Đã có GET secret có điều kiện, chưa có Owner step-up lifecycle đầy đủ. Không fetch secret sẵn hoặc tự coi login OTP là step-up |
| DEC-06 | Shared auth /api/v1 và TokenResponse | Frontend hiện dùng /api/auth và TokenDto shape khác. Giữ nguyên, tạo integration issue/gate; không đổi env base để phá auth |
| DEC-07 | Activity/Overview/Plans | Activity Should phase9 proposal; Overview proposed; Plans audit only. Team duyệt promotion riêng |
| DEC-08 | Vault DEK wording và stale invitation text | Các blueprint có wording DEK theo vault vs asset, workflow còn đoạn lời mời cũ dù Q3 override. Ghi conflict, dùng mới nhất cụ thể BENOWN-01; không tự implement cryptography |

## Trạng thái và bàn giao

`UI_COMPLETE`: UI implementation thật đáp ứng states/responsive/a11y đã kiểm, không phải screenshot hoặc prototype. `MOCK_VERIFIED`: MSW contract có nguồn/được duyệt, scenarios và negative cases đã chạy. `REAL_API_VERIFIED`: Backend thật được test với đúng auth/object scope/state/errors. Ba trạng thái độc lập; không suy ra cái sau từ cái trước.

Hiện tại: chỉ có **OWNER DESIGN READY FOR REVIEW**, 0 business screens production mới, 0 real Owner API verified. Shared refresh/logout race vẫn OPEN; giữ diagnostics hiện có, không sửa.

## Git và bảo toàn local

Local HEAD `fee05b1c798c0bc439457aa8c9ad91950e7f18a5`, main; docs untracked, source/package/config chưa đổi ở lần kiểm tra scope. Không setup lại, không npm install hoặc upgrade. Không tìm thấy AGENTS.md hay workflow team trong source đang có.

Branch đề xuất theo yêu cầu mới: `feature/owner-portal`; feature branches nhỏ chỉ khi cần. Chưa checkout/tạo branch, commit, push, merge hoặc PR. Trước source implementation cần duyệt design/plan và xác nhận branch sau khi kiểm working tree; không làm mất docs hoặc thay đổi local khác.

## Tài liệu active

Chỉ dùng OWNER_SCOPE, OWNER_DESIGN_SPEC, OWNER_SCREEN_INVENTORY, OWNER_USER_FLOWS, OWNER_IMPLEMENTATION_PLAN, OWNER_TASK_BACKLOG, OWNER_API_CONTRACT và OWNER_TEST_PLAN. FE01_* và FRONTEND_DESIGN_SPEC cũ là **SUPERSEDED — lịch sử**, không tiếp tục backlog Beneficiary Portal. Audit/setup/security findings vẫn là bằng chứng dùng lại, có ngày và phạm vi riêng. Prototype active: [owner-prototype.html](prototype/owner-prototype.html).
