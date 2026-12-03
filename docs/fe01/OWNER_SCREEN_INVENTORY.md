> **CURRENT CHECKPOINT · 03/12/2026:** Owner design/implementation được duyệt tại attachment04942e70. Đang làm trên `feature/owner-portal`, base `dfa7af6`, không commit/push/merge/PR. Source đã được triển khai; xem [OWNER_PROGRESS](OWNER_PROGRESS.md) và [OWNER_VERIFICATION_REPORT](OWNER_VERIFICATION_REPORT.md) cho trạng thái thực tế. Shared Notifications chưa tích hợp; Backend thật chưa xác minh. Các bước/gate dưới đây là đặc tả, không tự chứng minh đã hoàn thành.

# Owner Screen Inventory

**APPROVED INVENTORY — IMPLEMENTATION IN PROGRESS.** Phạm vi hiện hành là **Vault Owner**: UI tiếng Việt, branding AeternaVault, Premium Secure Fintech, Midnight Navy `#0B1220`, Slate `#1E293B`, Champagne Gold `#C8A96B`, Cloud White `#F8FAFC`, Dark Sidebar + Light Workspace. Tài liệu này thay inventory Owner + Beneficiary trước đây cho công việc sắp tới; các tài liệu cũ được giữ làm lịch sử, không làm backlog thực thi.

## Ranh giới và cách đọc

`Existing route` chỉ xác nhận có trong `src/config/portals.js`; audit hiện tại vẫn có `PAGES = {}` nên không đồng nghĩa business page đã hoàn thành. Owner home giữ `/owner/assets`. Mọi child route mới/Overview/tab Documents dưới đây là **PROPOSED**, chưa được phép thay production router.

Các capability A-OW-01…11 là contract draft tương ứng module OW-01…11, không phải API production đã xác nhận. Trước khi có OpenAPI, UI và MSW có thể phát triển bằng contract **MOCK_ONLY/PROPOSED được duyệt**, dùng dữ liệu giả trong memory. Thiếu backend thật không chặn toàn bộ UI; mutation có business rule chưa thống nhất vẫn phải disabled hoặc giới hạn trong prototype demo có nhãn, không biến fixture thành quy định production.

Quyền xử lý theo server/mock `allowedActions` và resource ownership. Backend phải kiểm tra lại mọi request; role guard và việc ẩn nút không thay authorization. Các rules dưới đây đã có nguồn **SOURCED_BLUEPRINT**, chưa phải LIVE_API_VERIFIED; không dùng workbook `Not Done` để suy ra runtime hiện tại.

## Nguồn và quyết định được cụ thể hóa

- Workbook gốc được đọc-only: [owner-backlog-extract.json](evidence/owner-backlog-extract.json), sheet `Backlog`. `A22/C22/E22/F22/H22` VAULT-01 và `A23/C23/E23/F23/H23` VAULT-02 là Must: cần CRUD vault, readiness và activation; không thể tạo asset vô ngữ cảnh vault.
- `Backlog!F27` tổng allocation Active mỗi asset ≤100%, đồng thời vượt ngưỡng trả 409; `F23` activation yêu cầu mỗi asset Active đủ **100%**, ≥1 asset Active và beneficiary account Active. `Backlog!F31/H31` chọn người bằng email trong allocation, account đã đăng ký Active, không self; **không bước add/invite/profile-edit riêng**. Nguồn API [§5–§7.1](evidence/backend-api-design.snapshot.md), yêu cầu [§4 G2](evidence/backend-project-requirements.snapshot.md).
- **Conflict cần user/team xác nhận:** prompt Owner mới yêu cầu thêm và cập nhật hồ sơ người hưởng, trong khi `Backlog!C31/F31` và API §7.1 không có capability này. Thiết kế đề xuất dùng “Phân bổ bằng email” và sửa tỷ lệ, không xây add/invite/profile-edit độc lập tới khi xung đột được chốt. Backend source không bị mô tả thành đã chạy thật.
- `Backlog!F29`, `F38/F39`: nominate phải eligible; active revoke có server random fallback; không candidate khi activate trả 422 NO_ELIGIBLE_EXECUTOR, vault giữ Draft. Nguồn [handover workflow §4](evidence/backend-handover-workflow.snapshot.md).
- `Backlog!F28`, `F56/F57`: life defaults 90 ngày +30 ân hạn; confirm reset NextDueAt; server job Warning/Triggered rồi mở case, không tự Approve. Nguồn [workflow §11](evidence/backend-handover-workflow.snapshot.md).
- `Backlog!F25/H25`: tài liệu gắn asset, PDF/PNG/JPEG/TXT ≤10MB, backend magic bytes, server AES-256-GCM; **không E2EE thật**. Nguồn [project requirements §4 G1](evidence/backend-project-requirements.snapshot.md), API §6. Đơn vị byte exact và DTO vẫn cần runtime contract xác nhận.
- `Backlog!A48/C48/F48/H48` HANDOVER-03 Must: Owner halt trước Approved, step-up OTP; result Cancelled + ProofOfLife reset. Nguồn [workflow §9](evidence/backend-handover-workflow.snapshot.md) và API §4; không còn thiết kế read-only-only cho Owner case.
- `Backlog!E26/F26/H26` OWN-5 và `E59/F59/H59` AUDIT-01 là Should, bao gồm vault access log khác actor-self activity; `E58/F58/H58` notifications Should trong workbook, nhưng prompt Owner hiện yêu cầu mandatory module. Kế hoạch giữ notifications mandatory theo yêu cầu hiện hành, activity Should chờ priority.
- Các path API trong source có prefix `/api/v1`; frontend auth hiện dùng `/api/auth`. Không đổi auth/base URL shared khi chưa chốt adapter/migration. Detailed endpoint mapping nằm trong `OWNER_API_CONTRACT.md`; source blueprint không chứng minh controllers, DTO triển khai hoặc live integration.

Không có nhiệm vụ xây Beneficiary Portal, identity/KYC, keys/receipts hoặc workspace Executor/LegalVerifier/Admin. Quản lý người thụ hưởng và người thi hành **bên trong Owner** vẫn thuộc scope. Chỉ theme `.av-owner`, modal `.av-owner-modal`; bốn portal khác và Landing/Auth giữ giao diện hiện tại.

## Module, 16 views và mức ưu tiên

| Module | Screen ID | Màn/route đề xuất | Phân loại |
|---|---|---|---|
| OW-01 | O01-VL | Danh sách kho `/owner/assets/vaults` | Must theo VAULT-01, PROPOSED child route |
| OW-01 | O01-VD | Chi tiết kho `/owner/assets/vaults/:vaultId` | Must readiness/activation, PROPOSED child route |
| OW-01 | O01L | Kho tài sản `/owner/assets` | Mandatory, existing route |
| OW-01 | O01D | Chi tiết `/owner/assets/vaults/:vaultId/assets/:assetId` | Mandatory behavior, PROPOSED child route |
| OW-01 | O01W | Wizard `/owner/assets/vaults/:vaultId/assets/new` | Mandatory behavior, PROPOSED child route |
| OW-02 | O02 | Người thụ hưởng `/owner/beneficiaries` + detail/editor dialog | Mandatory, existing route |
| OW-03 | O03 | Người thi hành `/owner/executor` | Mandatory, existing route |
| OW-04 | O04L | Hồ sơ bàn giao `/owner/handovers` | Mandatory, existing route; halt có step-up khi đủ điều kiện |
| OW-04 | O04D | Chi tiết `/owner/handovers/:caseId` | Mandatory behavior, PROPOSED child route; halt trước Approved |
| OW-05 | O05 | Audit Gói dịch vụ `/owner/plans` | Audit only; pricing/payment/subscription BLOCKED team confirmation |
| OW-06 | O06 | Điểm danh sự sống `/owner/proof-of-life` | Mandatory core, existing route |
| OW-07 | O07 | Nhật ký `/owner/activity-log` | Optional pending priority decision, existing route |
| OW-08 | O08 | Bảo mật `/owner/security` | Security UI/read summary; mutation contract-gated |
| OW-09 | O09 | Thông báo `/owner/notifications` + detail dialog | Mandatory, existing route |
| OW-10 | O10 | Tab Tài liệu `/owner/assets?tab=documents&vaultId=...&assetId=...` | Mandatory capability, PROPOSED integration recommended |
| OW-11 | O11 | Tổng quan `/owner/overview` | PROPOSED optional; không phải Owner home |

O10 dùng tab trong Digital Vault để tận dụng entry hiện có, không thêm top-level sidebar item. `/owner/documents` chỉ là phương án khác chưa được duyệt. O05 trong prototype là trang đánh giá yêu cầu, không phải màn pricing sản phẩm. O07/O11 không được đưa vào mandatory completion trước quyết định scope.

## O01-VL — Danh sách kho (bổ sung theo source)

- **Goal/actions:** chọn đúng vault trước khi quản lý tài sản. Primary “Tạo kho”; secondary lọc trạng thái, mở kho, sửa metadata, soft delete chỉ khi server cho phép và confirm. Không permanent delete.
- **Layout/data/components:** list vault name/description/status/asset count/readiness summary/version; PageHeader, DataTable, StatusBadge, Pagination, TextField + ConfirmDialog cho create/edit/delete.
- **Business/permission:** blueprint API §5, `Backlog!F22`: soft delete Draft/Active và không case mở; UnderHandover/Released/Closed không sửa (409). Chỉ own vault, foreign resource 404 theo scoped query.
- **UI states/mobile:** loading; empty tạo kho; filter empty clear; network/validation/409 giữ input; success đọc response. Mobile list cards, metadata wrap, dialog accessible.
- **API/acceptance:** A-OW-01 vault list/create/update/delete; T-OW-01-v1 ownership/list; -v2 validation/soft-delete confirmation/409; -v3 chọn vault giữ đúng context. Không đổi Owner home: O01L có vault picker/query và link “Quản lý kho”.

## O01-VD — Chi tiết kho và readiness (bổ sung theo source)

- **Goal/actions:** chuẩn bị kho đủ điều kiện kích hoạt. Primary “Kiểm tra & kích hoạt kho”; secondary mở tài sản/phân bổ/executor, sửa metadata, hướng dẫn bàn giao Should theo `Backlog!E30`.
- **Layout/data/components:** vault header/status; readiness checklist server; asset/beneficiary/executor summaries; hướng dẫn nếu phase Should được chọn; ReadinessChecklist, StatusBadge, ConfirmDialog, linked safe lists.
- **Business/permission:** `Backlog!F23`: ≥1 Active asset, mỗi Active asset allocation=100%, recipient Active; chưa executor thì server random. 422 NO_ELIGIBLE_EXECUTOR giữ Draft, không UI tự random; không optimistic Active.
- **UI states/mobile:** loading checklist; empty asset dẫn wizard đúng vault; failure 422 từng item; activate pending chặn duplicate; 409 stale version; success response Active, confirm effect. Checklist xếp dọc và link action rõ trên mobile.
- **API/acceptance:** A-OW-01 vault detail/readiness/activate; A-OW-02 allocations; A-OW-03 fallback status; T-OW-01-v4 readiness missing/exact100; -v5 activation 422 remains Draft; -v6 successful server activation, no duplicate. Source blueprint §5 + workflow §4.3, không live verified.

## O01L — Kho tài sản

- **Goal/actions:** tìm và đánh giá hồ sơ trong vault đã chọn. Primary “Thêm tài sản”; secondary chọn vault/quản lý kho, search/filter, chi tiết, clear; soft delete tài sản theo API §6 chỉ sau confirm và eligibility server, không delete vĩnh viễn.
- **Layout:** header count/CTA; tabs “Tài sản” và “Tài liệu” O10; search/filter; semantic table tên/loại, định danh masked, chỉ định tóm tắt, trạng thái, updatedAt; pagination. Không chart hoặc asset value giả.
- **Data/components:** safe summary IDs/type labels/masked identifiers/assignment summary/status/updatedAt/version/allowedActions/page-total; PageHeader, SearchInput, FilterBar, DataTable, StatusBadge, Pagination và standard state components.
- **Business/permission:** enum/state DTO implementation vẫn cần đối chiếu source; asset phải thuộc vault trong route và vault thuộc actor. Foreign asset 404 theo `Backlog!F24`; không fetch plaintext rồi che CSS. Secret endpoint tách riêng, step-up OTP theo `F21`.
- **UI states:** skeleton giữ toolbar; empty kho có CTA; search empty có clear filter; network error có Retry giữ query; success sau tạo/sửa cập nhật list phù hợp query hoặc giải thích item không khớp filter.
- **Mobile:** row thành list label/value, giữ tên/trạng thái/chỉ định; filter collapse nhưng keyboard dùng được; không horizontal scroll toàn trang.
- **API/acceptance:** A-OW-01 list/schema với cancellation. T-OW-01-a query đổi thì page reset; -b loading/empty/error khác nhau; -c response cũ không ghi đè query mới; -d DOM/log/storage không chứa secret; keyboard mở được detail.

## O01D — Chi tiết tài sản

- **Goal/actions:** kiểm tra hồ sơ và cập nhật trong quyền. Primary “Chỉnh sửa” khi allowed; secondary chỉ định người nhận, mở tài liệu, quay về list đúng query.
- **Layout:** breadcrumb, tên/trạng thái; thông tin tài sản, người nhận, tài liệu; side panel quyền/cập nhật gần nhất. Không hidden plaintext, không automatic reveal.
- **Data/components:** safe metadata + masked fields + assignment/document references + allowedActions/version; DetailSection, SecureField, StatusBadge; reuse AvModal/TextField cho editor; ConfirmDialog cho thay đổi quan trọng.
- **Business/permission:** API §5–§6: UnderHandover/Released/Closed vault chặn mutation 409; route có vaultId và assetId phải scoped cùng actor. Foreign asset 404 (`F24`), secret chỉ qua separate step-up endpoint (`F21`). Không auto reveal; nếu thiết kế reveal thì clear trên dialog close/logout và audit server.
- **UI states:** skeleton theo section; empty assignment/docs có CTA đúng quyền; load error Retry; 409 giữ input và báo version cũ; success dùng object/version response. Mutation chưa thống nhất chỉ xem proposal, không gửi như production.
- **Mobile:** một cột, actions wrap; edit dialog toàn chiều rộng khi cần, focus trở về trigger.
- **API/acceptance:** A-OW-01 get/update, A-OW-02 assignment, A-OW-10 documents; T-OW-01-e foreign ID không lộ dữ liệu; -f locked update denied; -g 409 không mất draft; navigation back giữ query.

## O01W — Wizard tạo tài sản

- **Goal/actions:** tạo hồ sơ đúng schema và review trước lưu. Primary Tiếp tục/Lưu hồ sơ; secondary Quay lại/Hủy có dirty confirmation.
- **Layout:** 4 bước loại → thông tin → rà soát bảo vệ/phân bổ dự kiến → review; tạo asset trước để có assetId, sau đó dẫn tới phân bổ thực sự tại O02 (phase3). Không gọi allocation trước create. Bank/crypto/social/documents/other là category fixture, schema fields exact cần runtime xác nhận.
- **Data/components:** vaultId/type schema/required rules, create permission; Stepper, TextField, select theo schema, error summary, ConfirmDialog, masked review. Phase2 không phụ thuộc phase3 assignment editor; thông báo rõ cần phân bổ đủ100% mới activate.
- **Business/permission:** editing/submitting là UI states; vault bắt buộc, tạo trong Draft/Active theo source. Create response ID rồi mới allocation email Active/not-self/percentage≤100 ở O02; asset tạo được khi chưa phân bổ đủ, activation riêng đòi100. Secret draft memory-only; không transaction create+allocation giả. Nếu phân bổ sau tạo lỗi, asset vẫn tồn tại và UI báo còn thiếu, không gọi create lại.
- **UI states:** load schema trước form; no eligible options có hướng dẫn; invalid field chặn next và focus lỗi; network/validation/409 giữ draft; pending chặn double submit; success tới O01D bằng ID response. Hủy không mutation.
- **Mobile:** “Bước n/4” thay 4 nhãn dài; form một cột; footer không che field/error khi keyboard mở.
- **API/acceptance:** A-OW-01 create/schema; A-OW-02 chỉ dùng sau có assetId ở phase3. T-OW-01-h validation; -i back/dirty cancel; -j duplicate submit; -k no sensitive draft persistence; -l request ordering create trước allocation, partial allocation failure không tạo asset trùng. Mock DTO/rules có nguồn vẫn phải được duyệt trước implementation.

## O02 — Quản lý người thụ hưởng trong Owner

- **Goal/actions:** quản lý allocation người nhận theo vault. Primary **“Phân bổ bằng email”**, secondary sửa tỷ lệ, xem asset assignments và revoke khi permitted. Prompt yêu cầu add/edit hồ sơ độc lập xung đột source; giữ decision pending, không implement invite/profile-edit giả.
- **Layout:** vault picker; matrix/list asset × recipient + totals; email/percentage allocation form; detail drawer safe account summary và assignments. “Cả kho” là batch trên mọi Active asset theo API §4, G2; không bảng group mới.
- **Data/components:** beneficiary ID/safe name/contact metadata, relationship fields nếu schema yêu cầu, status/version, eligible assets/groups, assignment IDs/allowedActions; DataTable, DetailDrawer/AvModal, TextField, AssignmentEditor, StatusBadge, ConfirmDialog.
- **Business/permission:** `Backlog!F27/F31`, API §7.1: existing account Active, không self, tổng Active mỗi asset≤100%, 2 decimal; concurrency vượt100 trả409. Activation đòi100% theo F23. Gỡ người khỏi vault revoke mọi allocations (`F32`, Should). Không sửa hồ sơ account hay KYC; conflict add/edit độc lập phải được user/team giải quyết.
- **UI states:** list/detail load độc lập; empty có CTA phân bổ bằng email; assignment empty có CTA; validation gắn field; 403/409 giữ server state; success refresh liên kết asset/beneficiary; revoke xác nhận rõ đối tượng/tác động.
- **Mobile:** list cards, drawer thành dialog toàn màn hình; PII masked, labels không cắt mất nghĩa.
- **API/acceptance:** A-OW-02 list/matrix/allocateByEmail/updatePercentage/revoke; T-OW-02-a Active-email/not-self/missing account; -b percentages sum≤100 + concurrency409; -c confirm cancel no request; -d locked409/revoke impact; -e no PII beyond allowed; -f batch whole-vault current Active assets; no independent add/invite/profile-edit request.

## O03 — Chỉ định người thi hành trong Owner

- **Goal/actions:** biết người thi hành hiệu lực và chính sách server. Primary “Chỉ định/Thay người thi hành”; secondary thu hồi theo điều kiện, hướng dẫn Should nếu được chọn. Không action cập nhật permission granular chưa có API.
- **Layout:** vault picker; assignment/history/person/status; server policy summary chỉ đọc; eligible nominee search; review trước nominate/revoke. Không checkboxes tự grant quyền.
- **Data/components:** vaultId/assignmentId, safe person summary, method/status/history, eligible candidates; policy summary và allowedActions; PersonSummary, StatusBadge, ConfirmDialog, candidate selector. Instructions riêng phase Should, không lẫn permission mutation.
- **Business/permission:** Owner nominate/revoke theo vault, không Executor workspace. `F29/F38/F39`: eligibility check server, active revoke ⇒ server random fallback; none eligible on activation ⇒422 giữ Draft. Permission checkboxes chưa có API quyền granular: chỉ summary có nguồn, không tạo mutation tùy biến. Hướng dẫn `F30` Should, server encrypted và chỉ Executor đọc khi case mở; không secret unlock bằng role.
- **UI states:** skeleton; unassigned có hướng dẫn; error load/save/409 giữ input; success response status; revoke confirmation/cancel; unavailable action hiện reason read-only.
- **Mobile:** một cột, permission text wrap, confirm không tràn viewport.
- **API/acceptance:** A-OW-03 current/history/eligible/nominate/revoke; T-OW-03-a nominee eligibility422; -b revoke fallback/cancel; -c no secret unlock; -d 409; -e no eligible activation422. Custom permission catalog/save không có source endpoint nên vẫn PROPOSED không mutation.

## O04L — Danh sách hồ sơ bàn giao của Owner

- **Goal/actions:** biết hồ sơ liên quan và mở detail; secondary filter/refresh. “Dừng hồ sơ” trong detail khi trước Approved và step-up OTP. Không nút tạo/duyệt pháp lý/release.
- **Layout:** header giải thích theo dõi hồ sơ và lối halt trước Approved; list/table mã/state/safe vault-asset references/updatedAt; pagination theo contract. Không mô tả Owner là read-only-only.
- **Data/components:** handover ID/safe title/state/asset count or summaries/update timestamps/allowedActions; DataTable, FilterBar, StatusBadge, Pagination, EmptyState/ErrorState.
- **Business/permission:** chỉ Owner-owned hồ sơ; allowlist nguồn có halt trước Approved (`Backlog!F48/H48`, API §4, workflow §9). OTP adapter/DTO cần runtime xác nhận; không legal decisions.
- **UI states:** loading; không có hồ sơ có copy bình thường, không thúc ép tạo; filter empty clear; error Retry; refresh success cập nhật timestamps/events, không bịa progression.
- **Mobile:** list label/value, status và next step wrap; mã dài đọc được.
- **API/acceptance:** A-OW-04 list/get; T-OW-04-a own/foreign filtering; -b empty/error/page; -c không render legal decision actions; -d list mở đúng detail.

## O04D — Chi tiết hồ sơ bàn giao

- **Goal/actions:** hiểu tiến trình và phản hồi khai tử sai. Primary “Dừng hồ sơ — Tôi vẫn còn hoạt động” chỉ trước Approved theo state/action; nếu không eligible primary xem tài sản/refresh. Secondary quay list.
- **Layout:** mã/state/current step; timeline dọc; asset references; panel “Quyền của chủ sở hữu” nêu read-only hoặc action được API cho phép. Không thanh % giả.
- **Data/components:** handover ID/state/ordered events/timestamps/safe actors/asset refs/nextAction/allowedActions/version; Timeline, StatusBadge, DetailSection, PermissionSummary.
- **Business/permission:** source `F48`: halt bắt buộc step-up OTP, trước Approved; successful response Cancelled + ProofOfLife reset. Sau Approved không halt; unknown action không tự render thực thi. Không tạo timestamp hoặc legal decision phía client. Enum legacy workflow cần mapping với DTO mới nhất, không tự transition.
- **UI states:** skeleton; timeline empty; 403/404 clear; error Retry; halt confirm→step-up pending/invalid/expired→submit; 409 nếu case đã Approved trong lúc nhập OTP không Cancelled giả; success đọc response. Không optimistic legal progression.
- **Mobile:** timeline một cột, ngày/actor/text wrap; asset references không lộ secret.
- **API/acceptance:** A-OW-04 detail/events/halt + step-up adapter cần runtime xác nhận; A-OW-01 safe refs; T-OW-04-e event order; -f foreign ID; -g OTP halt trước Approved→Cancelled/reset; -h Approved/expired OTP/409 không halt; -i unknown action/no legal mutation. SOURCED_BLUEPRINT, chưa LIVE_API_VERIFIED.

## O05 — Audit gói dịch vụ

- **Goal/actions:** xác định yêu cầu gói có thuộc scope chính thức không. Primary **không có CTA mua/đăng ký**; trong prototype chỉ “Xem checklist cần xác nhận”. Secondary quay kho.
- **Layout:** trang review có nhãn “Audit only — chờ team xác nhận”, bảng câu hỏi scope/contract và trạng thái NOT VERIFIED. Đây không phải production pricing page.
- **Data/components:** quyết định team, nếu có contract thì capability/limits do BE cung cấp; không tự đặt giá, trial, số tài sản hoặc plan features. Reuse PageHeader, Alert, simple table.
- **Business/permission:** không phát minh subscription states/payment flow; status audit pending/confirmed/out of scope là trạng thái tài liệu, không business account state.
- **UI states:** khi chưa có dữ liệu, giữ audit notice; không giả load API; lỗi tài liệu có cách quay lại; success chỉ là decision được ghi nhận sau duyệt, không báo mua thành công.
- **Mobile:** checklist một cột. **API/acceptance:** A-OW-05 audit chưa có endpoint; T-OW-05-a không network payment/subscription, không pricing giả; -b route không đưa vào mandatory completion. Implementation BLOCKED team confirmation; chỉ audit được phép.

## O06 — Life Check Workspace

- **Goal/actions:** hiểu lịch kiểm tra và chủ động phản hồi. Primary “Tôi vẫn đang hoạt động” khi allowed; secondary cấu hình cycle/grace, timeline, lịch sử nếu scope chốt.
- **Layout:** status band; lastConfirmedAt/nextDueAt/deadline với múi giờ; CTA; cấu hình; timeline. Source default90+30 ngày (`Backlog!F28`, workflow §11); limits lấy system contract, không tự coi mọi số dương hợp lệ.
- **Data/components:** server state/serverNow/timestamps, interval/grace cùng allowed ranges, permitted actions/version/events; LifeCheckStatus, Timestamp, ConfigForm, ConfirmDialog, Timeline, Alert.
- **Business/permission:** source F57: server Warning khi quá NextDueAt, Triggered khi quá grace mở case; không Approve/release. Quá hạn không đồng nghĩa qua đời; countdown không transition. Confirm reset NextDueAt theo current interval (F56).
- **UI states:** loading; chưa config có CTA; nearing due/overdue theo response; confirm pending chặn duplicate; network/409 giữ current status; success dùng timestamp/lịch mới từ response. Rule chưa duyệt chỉ cấu hình demo không mutation thật.
- **Mobile:** CTA và deadline trên cùng, mốc thời gian xếp dọc; timeline dọc, không chữ quá nhỏ.
- **API/acceptance:** A-OW-06 status/config/confirm/events; T-OW-06-a server timestamps; -b đổi client clock không transition; -c pending/409; -d overdue remains locked; -e config boundary theo contract. History chỉ làm khi team xác nhận.

## O07 — Nhật ký hoạt động

- **Goal/actions:** xem hoạt động Owner không lộ dữ liệu nhạy cảm. Primary lọc/tìm; secondary mở event safe metadata, reset filters, pagination. Chưa có export task.
- **Layout:** hai tab “Hoạt động của tôi” và “Truy cập kho”, Should theo nguồn. Tab1 `/me/activity` lọc actor; tab2 chọn vault, `/owner/vaults/{vaultId}/access-log` cho ai xem/tải tài nguyên kho của Owner. Query/filter/page riêng, không gộp thành cùng actor dataset.
- **Data/components:** event/time/action/status/redacted resource refs; tab access có safe actor summary trong vault Owner, không lọc actor=Owner; DataTable, SearchInput, FilterBar, Pagination. Không token/password/key/file contents trong payload/log.
- **Business/permission:** read-only owner scope; activity không thay audit security evidence. Chưa phân loại mandatory thì optional pending, không tự implement trước core flow.
- **UI states:** skeleton; chưa có activity khác filter empty; error Retry giữ filters; success refresh không biến event client thành server audit trail.
- **Mobile:** list events một cột; timestamp rõ timezone theo pattern; summary wrap.
- **API/acceptance:** A-OW-07 own-activity + vault-access-log blueprint §3/§4 (`F26/H26`,`F59/H59`); T-OW-07-a redaction; -b independent query/page; -c foreign vault404; -d actor-self tab không thấy log user khác; -e vault-access tab thấy permitted other actors truy cập vault Owner. Should priority chờ xác nhận trước implement.

## O08 — Security Settings (Owner lens)

- **Goal/actions:** biết trạng thái bảo mật thực tế. Primary xem/refresh summary; đổi mật khẩu/2FA/session action chỉ active sau contract và shared auth approval. Secondary đọc hướng dẫn hợp lệ.
- **Layout:** status account/2FA/session summaries được API cung cấp; từng setting với reason khi chưa hỗ trợ; confirm dialog trước mutation được duyệt. Không “security score” tự bịa.
- **Data/components:** safe account summary, actual 2FA enabled, current session metadata nếu API có, supported actions/reauth policy; DetailSection, StatusBadge, Alert, existing TextField/AvModal khi action được duyệt.
- **Business/permission:** reuse Authentication hiện có; không coi mock 2FA fixture là production security attestation. Auth mechanism/token storage/refresh race fix nằm shared approval riêng.
- **UI states:** loading; unsupported field ghi “Chưa có dữ liệu/contract”, không suy ra disabled; error Retry; success sau server-confirmed setting; validation/401/403/409 không báo đổi thành công. Pending disable duplicate.
- **Mobile:** settings stack, labels wrap, confirm form không tràn. **API/acceptance:** A-OW-08 summary + conditional mutations; T-OW-08-a actual/unknown status; -b no unsupported mutation; -c confirmation/cancel; -d no auth regression. Read summary UI thuộc preparation/core support, mutations BLOCKED contract/team approval.

## O09 — Thông báo Owner

- **Goal/actions:** biết việc cần làm liên quan tài sản, quyền, life check, bàn giao. Primary mở thông báo/detail; secondary filter/read status và mark read chỉ nếu API hỗ trợ.
- **Layout:** list unread/read/type/time; detail dialog với safe content và contextual action tới O01/O04/O06/O08; không WebSocket/realtime badge khi chưa có contract.
- **Data/components:** notification safe list projection ID/type/title/body/createdAt/readAt/resource reference; detail dialog từ selected item, không phát minh GET detail endpoint. Blueprint §11 list/unread-count/read/read-all; NotificationList, StatusBadge, AvModal, Timestamp/Pagination theo DTO xác minh.
- **Business/permission:** owner scope; deep-link mở resource phải kiểm tra quyền lại, không trust URL trong body; mark read không đổi business action state.
- **UI states:** loading; empty “Chưa có thông báo”; error Retry; selected item không còn thì close/reload list; mark read pending/error giữ server state, success refresh list/unread-count. Không giả detail API hoặc realtime.
- **Mobile:** list text wrap, detail dialog full width, target action rõ.
- **API/acceptance:** A-OW-09 list/unread-count/read/read-all sourced blueprint `F58/H58`, chưa live; dialog selected list item. T-OW-09-a list-projection detail/no extra GET; -b deeplink recheck; -c own notification only; -d retry/read count; -e no realtime assumption.

## O10 — Tài liệu pháp lý trong Digital Vault

- **Goal/actions:** upload và quản lý tài liệu với quyền rõ ràng. Primary “Tải tài liệu lên”; secondary metadata, xem/tải khi grant hợp lệ, retry upload.
- **Layout:** tab `/owner/assets?tab=documents&vaultId=...&assetId=...` được đề xuất; upload zone/allowed rules; list name/type/size/date/upload-scan-access states; metadata dialog. Không thêm sidebar item nếu chọn tab.
- **Data/components:** vaultId+assetId bắt buộc; IDs/type Will/OwnershipProof/Other; safe metadata không storageKey; allowed types PDF/PNG/JPEG/TXT, source≤10MB, upload/access status; FileUploader, UploadProgress, DocumentList, StatusBadge, AvModal. Blueprint download qua authenticated content endpoint; short grant chỉ alternative PROPOSED, chưa có bằng chứng đã hỗ trợ.
- **Business/permission:** `F25`/API §6:≤10MB PDF/PNG/JPEG/TXT, magic bytes khớp phía BE; server AES-256-GCM theo G1, không E2EE. Client validation chỉ UX; exact10MB bytes/scan schema chưa live xác minh, mock draft ghi rõ. Upload success không legal approval.
- **UI states:** list loading; empty upload CTA; client invalid type/size không upload; pending progress; failure retry; success metadata từ response. Scan pending chỉ nếu runtime DTO có; content403/404 không public fallback. Không giả grant TTL khi blueprint chỉ có content stream.
- **Mobile:** chọn file bằng nút rõ, dropzone không bắt buộc; tên file wrap, progress accessible, metadata dialog full width.
- **API/acceptance:** A-OW-10 asset-scoped upload/list/content/remove blueprint; T-OW-10-a allowlist/≤10MB/renamed executable BE reject; -b upload fail/retry; -c protection có nguồn/no E2EE; -d authenticated content foreign404/no public fallback; -e no bytes/keys/storage. Tab/back giữ vaultId/assetId.

## O11 — Owner Overview (PROPOSED)

- **Goal/actions:** thấy việc cần làm mà không dashboard trang trí. Primary “Mở kho tài sản”; secondary life check, thông báo quan trọng, activity khi approved.
- **Layout:** summary thật/mock có nhãn về tài sản/người nhận/executor/life; vùng “Cần bạn xử lý”; next check; recent activity; quick actions. Không graph/value/score tự đoán.
- **Data/components:** A-OW-11 aggregate hoặc tổng hợp approved APIs; counts/time/current status, safe notifications/activity; PageHeader, SummaryStrip, NextActionList, StatusBadge, compact Timeline.
- **Business/permission:** Owner-only counts, không secret fetching; missing source hiển thị chưa có dữ liệu, không 0 giả. Có trong prototype để review, chưa là mandatory requirement hoặc home.
- **UI states:** skeleton theo vùng; empty có lối kho; partial error từng panel; success refresh không reset toàn trang. Activity chưa approved có thể bỏ panel thay mock thành đã tích hợp.
- **Mobile:** vùng cần xử lý trước summary dài/activity, one/two-column responsive. **API/acceptance:** A-OW-11 overview + approved A-OW-01/02/03/06/09/07; T-OW-11-a counts/source; -b partial failure; -c no secret request; -d không đổi Owner home. Implementation chờ duyệt proposal.

## Requirement → Screen → API → Test mapping

Các test ID là kế hoạch test, **chưa phải kết quả PASS**; API ID là capability proposal, không endpoint production.

| Requirement/module | Screen | API dependency | Test cases và invariant chính |
|---|---|---|---|
| OW-01 vault + tài sản (C21–C24/F21–F24) | O01-VL/VD, O01L/D/W | A-OW-01; A-OW-02; A-OW-10 | T-OW-01-v1…v6 + a…k: CRUD/readiness/activation, query/ownership/step-up/masking |
| OW-02 allocation email (C27/F27,C31/F31,C32/F32) | O02 + O01D/W | A-OW-02 | T-OW-02-a…f: Active-email/not-self/≤100%, concurrency409, confirm/revoke; add/edit profile conflict pending |
| OW-03 chỉ định người thi hành Owner | O03 | A-OW-03 | T-OW-03-a…d: quyền/hướng dẫn, revoke eligibility, no secret unlock, conflict |
| OW-04 hồ sơ + halt (C48/F48/H48) | O04L/D | A-OW-04 + step-up + A-OW-01 | T-OW-04-a…i: ownership/timeline, OTP halt trước Approved, expired/409, no legal decisions |
| OW-05 audit gói dịch vụ | O05 | A-OW-05 audit; chưa endpoint | T-OW-05-a/b: không pricing/payment/subscription request; phân loại scope đúng |
| OW-06 proof of life | O06 | A-OW-06 | T-OW-06-a…e: server timestamps, clock skew, pending/conflict, no auto release, config ranges |
| OW-07 activity optional | O07 | A-OW-07 | T-OW-07-a…c: redact, page/filter, foreign ID |
| OW-08 security summary + gated mutations | O08 | A-OW-08 + auth hiện có | T-OW-08-a…d: unknown ≠ disabled, supported actions only, confirm, baseline auth |
| OW-09 notifications | O09 | A-OW-09 + destination capability | T-OW-09-a…e: detail, deeplink permission, mark-read contract, retry, no realtime assumption |
| OW-10 legal documents (C25/F25/H25,G1) | O10 + O01D | A-OW-10 | T-OW-10-a…e: source validation/server encryption/upload/retry/authenticated content/no sensitive persistence |
| OW-11 overview proposed | O11 | A-OW-11 + approved summaries | T-OW-11-a…d: data sources, partial error, no secret request, home unchanged |

Mỗi test group bổ sung 401/403/404/409/validation/network phù hợp capability, loading/empty/error/success, keyboard và responsive 360/390/768/1024/1440. CSS Owner không leak qua bốn portal khác; Auth/role routing/Axios baseline 63 tests vẫn phải PASS. Test behavior nghiệp vụ theo approved mock contract trước, real API verification ghi riêng sau.

## Approval checklist

1. Duyệt 16 views, wording và primary action; ưu tiên Digital Vault + Life Check + Handover Owner.
2. Duyệt child routes và tab Documents; Overview giữ PROPOSED, không đổi home; phân loại OW-07; xác nhận OW-05 audit-only.
3. Duyệt MOCK_ONLY DTO/state/action draft cho UI; rule chưa chốt không tự bật mutation, backend thật chưa có không chặn presentation/UI states.
4. Duyệt hook theme Owner và registry integration; không redesign portal khác hoặc đổi shared auth.
5. Chỉ sau design/plan approval mới code feature branch phù hợp. Không commit/push/merge/PR khi chưa được cấp quyền.

Completion phải báo riêng **UI_COMPLETE**, **MOCK_VERIFIED**, **REAL_API_VERIFIED**. Prototype review không đạt bất kỳ trạng thái implementation nào chỉ vì có thể bấm demo.
