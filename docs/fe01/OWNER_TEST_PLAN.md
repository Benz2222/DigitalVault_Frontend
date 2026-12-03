> **CURRENT CHECKPOINT · 03/12/2026:** Owner design/implementation được duyệt tại attachment04942e70. Đang làm trên `feature/owner-portal`, base `dfa7af6`, không commit/push/merge/PR. Source đã được triển khai; xem [OWNER_PROGRESS](OWNER_PROGRESS.md) và [OWNER_VERIFICATION_REPORT](OWNER_VERIFICATION_REPORT.md) cho trạng thái thực tế. Shared Notifications chưa tích hợp; Backend thật chưa xác minh. Các bước/gate dưới đây là đặc tả, không tự chứng minh đã hoàn thành.

# Owner Test Plan — AeternaVault

**WORKING CONTRACT — BLUEPRINT / MOCK_ONLY, LIVE UNVERIFIED.** Kế hoạch kiểm chứng cho phạm vi **Owner-only**, chưa phải kết quả test các business features. Không tạo task triển khai/test nghiệp vụ Beneficiary, Executor, LegalVerifier hoặc Admin Portal. Các role đó chỉ nằm trong kiểm tra **không regression** khi Owner thay đổi shared entry points.

## 1. Nguồn, trạng thái và nguyên tắc

- User scope Owner-only: attachment `1abf95cd-8d76-4a2f-81b5-eed8352c9ff9/Pasted text.txt`, OW-01…OW-11.
- Workbook `SWP391_Backlog (1).xlsx`, sheet Backlog, SHA256 `e4d64a086aa160fb1a175a94afbeb90df4377f6eed774109e7c52708fd6736b7`; [extraction](evidence/owner-backlog-extract.json). Source ranges cho từng nhóm ở bảng §3. Workbook không được sửa, không đổi Done từ kết quả prototype.
- [API blueprint](https://github.com/Benz2222/DigitalVault_Backend/blob/main/docs/architecture/api-design.md), [snapshot](evidence/backend-api-design.snapshot.md), file blob SHA `b3369f776f9f4c9605ffff0525fc4b248c68a91f`; source nói Approved nhưng chưa implement controller/API.
- [Project requirements](https://github.com/Benz2222/DigitalVault_Backend/blob/main/docs/requirements/project-requirements.md), [snapshot](evidence/backend-project-requirements.snapshot.md), file blob SHA `c9226136bbf00e85fc10e6b6284cfd22c71fb81d`.
- [Handover workflow](https://github.com/Benz2222/DigitalVault_Backend/blob/main/docs/architecture/handover-workflow.md), [snapshot](evidence/backend-handover-workflow.snapshot.md), file blob SHA `dc6f9d7eb1e2337de5b2de1b6bd568efb2cde282`.
- Các SHA là file blob SHA, không commit ref; URL main có thể thay đổi. [OWNER_API_CONTRACT.md](OWNER_API_CONTRACT.md) là đối chiếu API/rules/gaps sử dụng bởi plan này, không thay thế OpenAPI live.

Giữ React/JavaScript/Vite/Bootstrap/Axios/Vitest/Testing Library/MSW hiện có; không thêm test dependency. Test-first cho allocation/readiness/permissions/state transitions/cancellation quan trọng: viết hành vi mong muốn → chạy RED đúng lý do → code ít nhất → GREEN → review. Prototype throwaway không tính là implementation và không phải bằng chứng nghiệp vụ BE.

Mỗi ca có một test group cố định `T-OW-01`…`T-OW-11`, suffix nhận diện scenario. Tên file dưới đây đồng bộ với [OWNER_IMPLEMENTATION_PLAN.md](OWNER_IMPLEMENTATION_PLAN.md), là **đích dự kiến sau phê duyệt**, chưa tồn tại và chưa chạy. Implementation plan là nguồn chuẩn của file paths. API adapters nằm trực tiếp trong `src/callapi/` theo file map của plan; kiểm tra contract adapters tập trung ở `src/callapi/ownerContracts.test.js` trong P10.1, không tạo cây service/test `src/callapi/owner/` riêng. Không dùng `--passWithNoTests`, skip hoặc sửa rule nhằm biến gate thành PASS. Một lệnh có 0 test được thực thi không phải verification hợp lệ.

## 2. Baseline và phân cấp kết quả

Baseline được lưu trong [TEST_REPORT.md](TEST_REPORT.md): lint PASS; Vitest 63 passed/0 failed/0 skipped; build PASS; auth smoke PASS; responsive PARTIAL; real backend và IntelliJ debugger NOT VERIFIED. Đây là kết quả lịch sử, **không tuyên bố đã rerun trong bước đồng bộ plan**. Khi bắt đầu implementation hoặc thay source phải chạy lại các lệnh gate.

Security diagnostics riêng tại [SECURITY_FINDINGS.md](SECURITY_FINDINGS.md), `security/security-test-results.json`: lần chạy trước có **3 passed / 2 RED failed**; failure là refresh sau logout và refresh A ghi đè phiên B. Giữ nguyên finding, không sửa shared auth khi chưa thống nhất FE02. Không gộp thành “tất cả tests PASS” chỉ vì suite mặc định63 PASS.

| Cấp nghiệm thu | Điều kiện | Không chứng minh |
|---|---|---|
| **UI_COMPLETE** | Màn mandatory thật đã đăng ký route, đủ states/validation/a11y/responsive theo acceptance; không còn placeholder của feature đã cam kết | Không phải chỉ prototype HTML; không khẳng định backend đã tích hợp |
| **MOCK_VERIFIED** | Test component/API qua handler Owner đã approved; flow và negative cases chạy có evidence, label mock rõ | Không chứng minh BE encryption/authorization/transaction/jobs/provider |
| **REAL_API_VERIFIED** | Contract live đã chốt, API/session adapter approved, backend thật có fixture test riêng, browser/network/permission assertions PASS | Không được suy ra từ MSW hoặc blueprint approved |

Module có thể UI_COMPLETE + MOCK_VERIFIED nhưng REAL_API_VERIFIED=BLOCKED. Mọi báo cáo nêu rõ số executed/passed/failed/skipped, source revision, viewport và backend/mock mode; không báo cross-role E2E PASS khi chưa chạy.

### Kiểm tra thiết kế hiện có — tách khỏi nghiệm thu sản phẩm

[Owner prototype](prototype/owner-prototype.html) và script hiện có [owner-prototype-check.cjs](evidence/owner-prototype-check.cjs) có [report](evidence/owner-prototype-report.json) trạng thái **PASS**: 16 views × 5 widths = **80** phép kiểm layout, không tràn ngang và mỗi view có một h1. Report còn ghi kiểm tra Owner-only navigation, search/filter/wizard memory demo, allocation validation, halt minh họa, notification count/deep link, TXT/EXE demo, UI states và menu keyboard; `pageErrors`/HTTP `requests` đều rỗng.

Đây là **DESIGN_PROTOTYPE_VERIFIED trong phạm vi script**, không phải UI_COMPLETE production hoặc MOCK_VERIFIED qua MSW. Prototype là HTML độc lập, không gọi API; OTP/permissions/uploads/transitions chỉ là minh họa. Các ca Owner production ở §4 vẫn **NOT RUN**, real backend chưa được xác minh. Lần đồng bộ tài liệu này chỉ đọc evidence có sẵn, không chạy lại test.

Lệnh tái lập riêng kiểm tra prototype, chỉ khi artifact thay đổi hoặc cần review mới:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH='C:/Users/phamh/Documents/Codex/tools/playwright/browsers'
& 'D:/DigitalVault_LocalTools/node-v24.23.0-win-x64/node.exe' docs/fe01/evidence/owner-prototype-check.cjs
```

## 3. Requirement → Screen → API → test group

| Requirement / nguồn | Screen/view review | API | Test group | Priority/dependency |
|---|---|---|---|---|
| OW-01; Backlog `A22:K24` VAULT-01/02,ASSET-01; OWN-1 | vaults, vault-detail, assets, detail, wizard | A-OW-01 | T-OW-01 | Must; kho/readiness/activate là dependency assets |
| OW-02; `A27:K27`,`A31:K33` | beneficiaries, assignment trong detail/wizard | A-OW-02 | T-OW-02 | Must; gỡ toàn beneficiary Should; assets/kho |
| OW-03; `A29:K30`,`A38:K38` | executor, instructions ở detail/vault-detail | A-OW-03 | T-OW-03 | Revoke Must; nominate/instructions Should sourced; kho/eligibility |
| OW-04; `A46:K48`, nhất là HANDOVER-03 | handovers, handover-detail | A-OW-04 | T-OW-04 | Halt Must; G-STEPUP/G-CASE-DETAIL chặn real action/detail |
| OW-05; user scope audit requirement, workbook/API chưa có plans | plans | A-OW-05 | T-OW-05 | Audit-only; pricing/payment/subscription BLOCKED_CONFIRMATION |
| OW-06; `A28:K28` OWN-3; workflow §§5,11 | life | A-OW-06 | T-OW-06 | Must; server timing/ranges và DTO |
| OW-07; `A26:K26`,`A59:K59` | activity | A-OW-07 | T-OW-07 | Should có nguồn; Owner phase priority cần duyệt |
| OW-08; `A15:K15`, API§3 | security | A-OW-08 | T-OW-08 | Owner scope; shared API/auth coordination |
| OW-09; `A58:K58` Should, user scope mới yêu cầu Owner | notifications | A-OW-09 | T-OW-09 | Mandatory Owner; REST contract/DTO |
| OW-10; `A25:K25` OWN-4, G1 | documents, documents tab trong detail | A-OW-10 | T-OW-10 | Must; asset context/file limit/DocumentType DTO |
| OW-11; user đánh Proposed, API§4 dashboard | overview | A-OW-11 | T-OW-11 | PROPOSED; chỉ test product khi được phê duyệt |

Đủ16 views review: tám view Owner trước đây (overview/assets/detail/wizard/beneficiaries/executor/life/documents) + vaults/vault-detail/handovers/handover-detail/plans/activity/security/notifications. Prototype views không tương đương16 production routes đã được duyệt. OW-11 và route mới vẫn Proposed; không đổi home role chỉ vì có màn overview.

## 4. Test cases theo nhóm

### T-OW-01 — Vault và Digital Assets

**Planned test files theo P2.1/P2.2:** `src/pages/owner/vaultsAndAssets.test.jsx`, `src/pages/owner/assetWizard.test.jsx`, `src/pages/owner/ownerStepUp.test.jsx`. Assertion readiness/ownership/metadata đặt trong integration tests này; adapter contract bổ sung tại `src/callapi/ownerContracts.test.js` của P10.1. Dependencies: A-OW-01, I-AUTH, category/secret DTO.

| Case | Layer | Assertion độc lập |
|---|---|---|
| .01 CRUD vault | Component+MSW, sau đó real smoke | Create gửi name/description, Draft; update mang version; soft delete chỉ Draft/Active không case mở; không có permanent-delete action |
| .02 readiness | Unit+MSW | Zero asset → chưa ready; mỗi asset Active phải đủ100.00%, beneficiary Active; checklist không biến lỗi fetch thành ready |
| .03 activation | MSW+BE integration | Thiếu điều kiện422, giữ Draft; đủ thì Active; không executor thì BE random; no eligible422 không xuất hiện kho Active thiếu assignment |
| .04 list/search/filter | Component+MSW | Chọn kho trước, không lẫn tài sản kho khác; whitelist query đúng contract; trang tiếp/thay filter không giữ hàng stale; missing DTO filter không giả endpoint aggregate |
| .05 detail/secret | Component+MSW+BE auth test | List/detail metadata không secret; reveal chỉ gọi endpoint step-up sau xác nhận đủ quyền; 403step-up không reveal; close/logout/unmount xóa value đã reveal |
| .06 update conflict | MSW | Gửi version;409 giữ dữ liệu người nhập và đề nghị reload, không ghi đè âm thầm; vault UnderHandover/Released/Closed khóa mutation |
| .07 ownership | MSW+BE integration | Vault/asset foreign hoặc asset không thuộc vault route →404, không tiết lộ Owner khác; wrong role403; hai tầng ownership đều được kiểm |
| .08 wizard | Component+browser | Bước bắt buộc chặn Next; Back không mất form; review masked; double submit không tạo bản sao; request fail giữ form, retry có kiểm soát; validation theo DTO đã duyệt |
| .09 transient state | Component | Loading/empty/error/success riêng; request đọc bị hủy/response cũ không ghi lên kho vừa chọn; dữ liệu UI không vào localStorage/console |

BE transaction/random/encryption assertions chỉ REAL_API_VERIFIED khi test backend thật; MSW case chỉ chứng minh UI xử lý response đó.

### T-OW-02 — Beneficiary Management trong Owner

**Planned test files theo P3.1:** `src/pages/owner/beneficiaries.test.jsx`, `src/utils/owner/allocationPercent.test.js`; unit test kiểm `parsePercentageToBasisPoints` trong `src/utils/owner/allocationPercent.js`. Adapter sử dụng `src/callapi/ownerBeneficiaryApi.js`; contract integration ở P10.1. Dependencies: T-OW-01, A-OW-02, precision/bulk DTO.

- **.01** Chọn email tài khoản Active ngay lúc phân bổ; self-email, chưa đăng ký hoặc inactive bị từ chối. Không có create/invite/edit-profile user endpoint trong UI/service. Server giữ role cũ và thêm Beneficiary, FE không gửi role.
- **.02** Bảng literal decimals:33.33+33.33+33.34=100.00 hợp lệ;33.33×3=99.99 còn thiếu readiness;60.00+40.01 vượt100; ba chữ số thập phân bị báo validation theo contract. Tính integer hundredths sau parse decimal đã validate; không dùng float tổng để quyết định100. Min/zero percentage phải chốt BE trước test kỳ vọng chính thức.
- **.03** Update allocation gửi `{ percentage, version }`; stale version409; vượt tổng đơn lẻ422. Mô phỏng hai request concurrent vượt tổng nhận một409; không báo cả hai thành công. BE integration mới xác minh lock/constraint thật.
- **.04** Bulk theo kho áp dụng mọi asset Active, không thêm bảng nhóm. Response/atomicity chưa chốt thì mock phải ghi MOCK_ONLY, không suy ra partial success hay all-or-nothing production.
- **.05** Revoke allocation chuyển Revoked; gỡ beneficiary khỏi kho revoke mọi allocation của user trong kho, không xóa user/profile. Confirm trước thay đổi nhạy cảm, cancel không gọi mutation. Readiness cập nhật sau mutation.
- **.06** Empty allocations ≠ asset grant; không xây Beneficiary Portal hoặc unlock secret vì có allocation. Foreign-resource404, wrong role403; kho khóa chỉnh sửa theo BE response.

### T-OW-03 — Executor Assignment trong Owner

**Planned test file theo P4.1:** `src/pages/owner/executorAssignment.test.jsx`, bao phủ `src/callapi/executorAssignmentApi.js` qua MSW; adapter contract ở P10.1. Dependencies: A-OW-03, kho, enum/paging/instructions DTO.

- **.01** Search dùng eligible endpoint theo vaultId, chỉ userId/fullName/organization; không render/request email/phone chưa được phép. Loading/empty/no eligible có lời giải thích, không lấy toàn bộ Users.
- **.02** Nominate gửi executorUserId; ineligible422 không thay assignment; success hiển thị Pending (wire enum chờ chốt), không tự hiện Active trước Executor accept. Assignment cũ giữ history/Revoked theo BE.
- **.03** Revoke khi kho Active: confirm, gọi DELETE, refetch current/history; BE trả assignment replacement thì hiển thị. UI không random hoặc tạm coi kho Active không còn executor là kết quả hoàn tất.
- **.04** No eligible422/load error: không báo random thành công, tải trạng thái chính thức và hướng dẫn hỗ trợ. Vault UnderHandover/Released/Closed chặn thay đổi409.
- **.05** Hướng dẫn kho/asset chỉ khi Should task được duyệt; save failure giữ input; không log/persist nội dung; không dựng công cụ FE crypto. Không cấp quyền secret/expiry tùy ý bằng checkbox không có API.
- **.06** Không điều khiển accept/decline/case của Executor từ Owner. Eligibility có thể mất giữa list và PUT; test server422 dù item từng hiện eligible.

### T-OW-04 — Handover list/detail và halt

**Planned test files theo P7.1/P2.2:** `src/pages/owner/handovers.test.jsx`, tái sử dụng `src/pages/owner/ownerStepUp.test.jsx` cho step-up. Kiểm quyền và state matrix trong các test này, không tạo utility test chưa có consumer trong plan. Adapter là `src/callapi/ownerHandoverApi.js`; contract integration ở P10.1. Dependencies: A-OW-04, G-STEPUP, G-CASE-DETAIL, state DTO.

- **.01** List chỉ hồ sơ của Owner; detail dùng summary/timeline được BE cho phép. Không gọi endpoint Executor/LegalVerifier để lấp thiếu Owner detail. Missing summary asset fields hiển thị contract-blocked, không bịa thành API thật.
- **.02** Ma trận literal halt: Pending_Executor/Draft/Pending_Legal/Additional_Info có thể đề nghị halt; Approved/In_Progress/Completed/Rejected/Cancelled không khả dụng. Server409 khi status đổi sang Approved trong lúc modal mở; refetch và bỏ confirm stale.
- **.03** Step-up Owner thiếu/hết hiệu lực403: giữ dữ liệu kín và không báo halt thành công. Chưa có endpoint Owner thì mock-only UI/exploration có nhãn, real action BLOCKED; không gọi `/beneficiary/step-up/*`, không coi login2FA là step-up.
- **.04** Halt được BE chấp nhận →Cancelled, proof-of-life reset theo GET, assignment Executor vẫn Active theo Backlog G48; double submit không chạy transition lặp, repeated transition409 được xử lý.
- **.05** Foreign case404; wrong role403. Không lộ evidence/death certificate/conversation/verifier identity ngoài projection cho phép. Không có Owner approve/reject/upload death certificate control.
- **.06** Timeline dùng trạng thái DB Q4; quá hạn Proof of Life chỉ mở quy trình, không hiển thị “đã qua đời” hay tự unlock/release.

### T-OW-05 — Plans audit-only

**Hiện không tạo business test file/handler payment.** Dependencies: quyết định team chưa có. Review prototype `plans` phải ghi chưa xác nhận scope/contract; không giá, checkout, CTA mua hoạt động, credit-card form hoặc request payment. Khi được duyệt sau này phải lập API/test cases mới trước implementation; không đánh module plans UI_COMPLETE chỉ vì có màn giải thích.

### T-OW-06 — Proof of Life

**Planned test file theo P5.1:** `src/pages/owner/proofOfLife.test.jsx`, bao gồm fake-clock presentation/transition assertions và `src/callapi/proofOfLifeApi.js` qua MSW. Adapter contract ở P10.1. Dependencies: A-OW-06, giới hạn/server timing DTO.

- **.01** Dữ liệu mặc định mock theo nguồn90+30, nhưng render actual GET values khi server cấu hình khác; không hardcode30+7. Hiển thị lastConfirmedAt/nextDueAt/status, giá trị thiếu không hiển thị ngày vô lý.
- **.02** Settings gửi intervalDays/graceDays, validate bounds Backend đã chốt; chưa có bounds thì không tuyên bố rule chính thức. BE422/400 giữ form, success refetch lịch BE; không chỉ cộng ngày trên client rồi báo lưu.
- **.03** Confirm POST **không body**; button busy/double click guarded; success refetch timestamps; failure không ghi lần xác nhận giả.
- **.04** Active/Warning/Triggered fixtures đủ loading/empty/error/success. Sử dụng fake time chỉ kiểm countdown display; advance client clock qua deadline/grace không phát lệnh open-case/unlock/grant, không thay state BE. Tab ngủ rồi quay lại/refetch không tạo transition client.
- **.05** Null/invalid/offset timestamps, timezone Asia/Saigon, serverNow chưa có: rõ dữ liệu thiếu/ước tính; không âm vô hạn hoặc khẳng định đã mất. Timer cleanup trên unmount.
- **.06** GET settings riêng/history endpoint chưa được API§4 xác nhận: không gọi endpoint tưởng tượng; blocked phần lịch sử cho tới contract, không giả history từ timestamps hiện tại.

### T-OW-07 — Activity và access log

**Planned test file theo P9.1 nếu Should phase được duyệt:** `src/pages/owner/activityLog.test.jsx`, bao phủ `src/callapi/ownerActivityApi.js` qua MSW; contract integration ở P10.1. Sources Backlog F26/F59, API§§3,4,13.

- **.01** Tab hoạt động cá nhân chỉ `/me/activity` actor hiện tại; tab truy cập kho dùng `/owner/vaults/{vaultId}/access-log` cho kho đang chọn. Log actor khác chỉ xuất hiện hợp pháp trong access-log kho Owner, không trộn vào personal tab.
- **.02** page/pageSize mặc định1/20, boundaries1…100; khi chuyển kho/filter reset page; stale response không ghi đè tab mới. Time/action/search whitelist chỉ gửi sau chốt contract, không reuse query Admin.
- **.03** Không render raw secret/token/OTP/file body trong rows/detail/error; test fixture hostile text được render text, không HTML injection. Không có sửa/xóa audit.
- **.04** Foreign vault404; error/empty distinct; log entry từ backend actor/role/time/action/outcome fields thiếu phải fallback rõ, không tự gán “thành công”.

### T-OW-08 — Owner Security Settings, không rewrite auth

**Planned test file theo P8.2:** `src/pages/owner/security.test.jsx`, bao phủ `src/callapi/ownerSecurityApi.js` qua MSW; contract integration ở P10.1. Dependencies: A-OW-08, I-AUTH, shared-team approval; current diagnostic regression giữ riêng.

- **.01** GET2FA/sessions render trạng thái thực tế; read error không tạo fake “an toàn100%”; setup/enable/disable là action riêng, render không tự setup TOTP.
- **.02** Đổi password gửi currentPassword/newPassword; error không báo thành công; server revoke phiên khác và SecurityStamp semantics được verify ở real backend. Không log/persist password.
- **.03** TOTP setup hiển thị otpauthUri/manualKey chỉ trong modal tạm; enable gửi code; recovery codes hiện một lần, clear khi đóng/unmount/logout; không localStorage/console/screenshot evidence có secrets. Test dùng fixture giả và chụp ảnh đã masked.
- **.04** Disable yêu cầu password/code; wrong OTP/rate-limit/error không tắt UI giả. Email2FA và Google-only initial password thiếu OTP-request/body contract thì control thật blocked, không tự reuse Beneficiary step-up.
- **.05** Session revoke đúng sessionId, confirm, success refetch; foreign session404; không có token trong table. Revoke phiên hiện tại phải có rule backend chốt, không đoán behavior.
- **.06** Auth baseline login/logout/multi-role/session expiry vẫn PASS. Tái chạy security diagnostics riêng khi remediation được duyệt/shared auth thay đổi, hai RED phải được xử lý trong scope riêng với FE02; không đổi assertion để che lỗi.

### T-OW-09 — Owner Notifications

**Planned test file theo P8.1:** `src/pages/owner/notifications.test.jsx`, bao phủ `src/callapi/ownerNotificationApi.js` qua MSW; contract integration ở P10.1. Dependencies: A-OW-09, row DTO. Mandatory Owner theo scope mới dù Backlog E58 Should.

- **.01** List/paging/isRead theo contract; chỉ user hiện hành. Empty all vs empty unread vs request error riêng; badge count từ endpoint, lỗi fetch không tự đặt0.
- **.02** Mark one/read-all dùng POST,204; success reload count/list. Mark đã đọc lại không trừ badge lần nữa/không count âm; failure rollback/không đánh dấu thành công giả. Double click guarded.
- **.03** Detail dùng row projection đã được phép; không invent GET notificationId. Không render secret/link token lâu dài, không chạy HTML/script từ message; deep link sang Owner resource vẫn kiểm quyền404/403.
- **.04** Không WebSocket/realtime claim; refresh REST có busy/error, no duplicate notifications do refresh; logout clears previous user's data.

### T-OW-10 — Legal Documents

**Planned test file theo P6.1:** `src/pages/owner/legalDocuments.test.jsx`, bao gồm validation boundaries và `src/callapi/legalDocumentApi.js` qua MSW; adapter contract ở P10.1. Dependencies: A-OW-10, active vault/asset, byte threshold/DocumentType/metadata DTO.

- **.01** File allowlist PDF/PNG/JPEG/TXT, DocumentType Will/OwnershipProof/Other; blank/oversize/disallowed upload bị chặn hoặc báo BE400/413/415. Boundary đúng số byte “10MB” phải chốt Backend trước test số literal; không ngầm quyết định decimal vs binary MB.
- **.02** Real BE test: `.exe` đổi tên `.pdf`, MIME khác magic bytes, truncated/malformed content bị từ chối. FE MIME/extension test không chứng minh server validation.
- **.03** multipart đúng file field và DocumentType field sau chốt; cancel/error không tạo metadata thành công giả; network retry không duplicate khi chưa có idempotency policy. Upload progress/busy rõ, response chậm khi chuyển asset không ghi vào asset mới.
- **.04** List metadata không storageKey/token; view/download chỉ đúng vault/asset/document; wrong containment/foreign404; mutation khi handover409; removed document không còn download hợp lệ.
- **.05** Stream attachment xử lý browser download, revoke Object URL, không localStorage/binary cache tự viết. Integrity error không tải file lỗi thành công. BE integration mới xác minh SHA-256/decrypt.
- **.06** Nhãn đúng “mã hóa phía server” G1, không E2EE; không có FE key generation/decryption UI. Owner legal asset docs không được coi là death certificate submission. No real legal documents in fixtures/evidence.

### T-OW-11 — Overview Proposed

**Chỉ tạo tests sau khi scope được duyệt**, theo P9.2: `src/pages/owner/overview.test.jsx`, adapter `src/callapi/ownerApi.js`, A-OW-11. Counts và summaries đến dashboard DTO đã chốt; error không biến thành 0; mock luôn có label. Quick actions respect permissions, recent activity/notifications lấy endpoint có nguồn. Không fake charts/security score. Không đổi home route hoặc tính hoàn thành mandatory Owner dựa vào dashboard prototype.

## 5. Verification theo phase

Tất cả phase chờ design/plan approval và branch workflow được phép; không code sản phẩm trực tiếp trên main. Bảo toàn docs/ đang uncommitted. Sau mỗi thay đổi source, chạy targeted test rồi gate toàn suite; không lặp broad tests khi chỉ sửa prose và shared code không đổi.

| Phase | Deliverable/test focus | Dependency/gate | Verification command dự kiến |
|---|---|---|---|
| 1 Owner design system | P1.1/P1.2 Owner shell/states/dialog/table, focus, cancel, CSS boundary | Approved spec, không làm đổi global tokens/FE02 mặc định | `npm run test -- src/components/layout/ownerBoundary.test.jsx src/components/owner/ownerFoundation.test.jsx`; `npm run lint`; auth suite nếu shared entry đổi |
| 2 Assets + vault foundation | T-OW-01: vault/readiness/activate, assets/wizard/secret gates | A-OW-01, I-AUTH/DTO; reveal real blocked step-up | `npm run test -- src/pages/owner/vaultsAndAssets.test.jsx src/pages/owner/assetWizard.test.jsx src/pages/owner/ownerStepUp.test.jsx` |
| 3 Owner beneficiaries | T-OW-02, exact decimal allocation, email Active, bulk/revoke | Phase2, sourced G2/Q3; bulk DTO | `npm run test -- src/pages/owner/beneficiaries.test.jsx src/utils/owner/allocationPercent.test.js` |
| 4 Executor assignment | T-OW-03 current/history/nominate/revoke | Kho, eligible candidates; Should instructions approval | `npm run test -- src/pages/owner/executorAssignment.test.jsx` |
| 5 Proof of Life | T-OW-06, 90+30, confirm/settings/countdown read-only | Backend state/ranges/clock DTO | `npm run test -- src/pages/owner/proofOfLife.test.jsx` |
| 6 Legal docs | T-OW-10 file validation/upload/download | Assets, DTO/limit/DocumentType | `npm run test -- src/pages/owner/legalDocuments.test.jsx` |
| 7 Owner handovers | T-OW-04 list/timeline/halt, no legal powers | Phase5, G-STEPUP/G-CASE-DETAIL; no fake real action | `npm run test -- src/pages/owner/handovers.test.jsx src/pages/owner/ownerStepUp.test.jsx` |
| 8 Notifications/security | T-OW-09 + T-OW-08 | Shared-team coordination; missing OTP flows blocked | `npm run test -- src/pages/owner/notifications.test.jsx src/pages/owner/security.test.jsx` |
| 9 Approved supporting scope | T-OW-07; T-OW-11 only if approved; T-OW-05 audit only | Priority decisions, no payment by default | `npm run test -- src/pages/owner/activityLog.test.jsx`; `npm run test -- src/pages/owner/overview.test.jsx` chỉ sau tạo và duyệt overview |
| 10 Integration/review/polish | P10.1 contract adapter, all approved Owner scenarios, responsive, other-role regression | Actual backend/contract/session adapter, branch review; do not merge on stale evidence | `npm run test -- src/callapi/ownerContracts.test.js`; `npm run lint`; `npm run test`; `npm run build`; `npm run dev` + browser tests below |

Commands list **planned artifacts**, not runnable proof today. Renaming test/service paths in the final implementation plan requires updating this table, not using an empty-filter run to satisfy a gate. Shared Foundation tests run only after files exist. Phases2–9 end with `npm run lint`, `npm run test`, `npm run build` when code changes; record failures by name and classify existing vs new, never remove original63 tests.

## 6. Browser, responsive và non-regression

**Browser tool:** Playwright local đã có; dùng Node24/interpreter tương thích dự án, không thêm dependency. Toolkit `C:\Users\phamh\Documents\Codex\tools\playwright`, browsers directory cùng toolkit. Dev URL đọc từ Vite; kỳ vọng50808, không bypass lock hoặc kill server của người khác. Prototype có thể mở độc lập; production smoke phải chạy app thật.

**Product browser checks theo P10.2:** chọn script/entry point khi app đã được implement, rồi ghi lệnh thực tế vào evidence; chưa định nghĩa lệnh gọi một script chưa tồn tại. Dùng fixture giả tách context OwnerA/OwnerB; đóng browser/context do kiểm tra tạo, không chụp token/secret. `owner-prototype-check.cjs` ở §2 chỉ kiểm HTML thiết kế, không thay product browser acceptance.

Assertions theo viewport **360,390,768,1024,1440px**:

1. Mỗi mandatory Owner route + nested views đã duyệt render, không PlaceholderPage; không horizontal overflow, text/CTA không cắt, bảng có responsive strategy rõ; wizard/modal không vượt màn.
2. Mobile menu mở/đóng, Escape/focus return/focus order, keyboard-only forms/steps/confirm; dialog focus trap; labels và error association; state không chỉ truyền đạt bằng màu. Kiểm tra contrast text/button/status ở trạng thái thật, target WCAG2.2AA; không báo đạt toàn tiêu chuẩn chỉ từ screenshot.
3. Zoom200%, long Vietnamese names, long filename, empty/large list, network slow/error,403/404/409/422, double submit. Không có console runtime error hoặc unexpected API request; request logs chỉ path/status/timing, không body/token.
4. Chụp desktop1440/mobile390 cho từng view; đặc biệt assets/life/handovers. Với năm widths ghi overflow/layout assertions và screenshot nếu lỗi; không coi phép đo scrollWidth là full responsive acceptance.
5. Auth smoke cũ: Owner2FA login, logout, wrong-role denied, multi-role switch, invalid session/refresh path. Check token/session handling mà không sửa shared contract.
6. Các portal khác: snapshot/route/navigation trước–sau tại390/1440, auth guard và current placeholder/page behavior giữ nguyên, không áp màu Owner lên layout của role khác. Không tạo new business acceptance/backlog cho Beneficiary/Executor/LegalVerifier/Admin.

**Owner acceptance flows:**

- Kho Draft → asset → valid allocation100% → readiness → activate; missing/inactive beneficiary/no eligible executor phải fail đúng; soft-delete permitted conditions riêng, không permanent delete.
- Chọn email beneficiary đã có account → allocate/update/revoke → readiness phản ánh tổng mới; không invite/profile CRUD.
- Nominate eligible executor → pending/status từ BE → revoke trong Active → replacement BE random; Owner không accept hộ Executor.
- Configure90+30 mặc định có nguồn hoặc giá trị BE thực tế → confirm → nextDueAt từ BE; clock client quá hạn không unlock.
- Upload legal fixture → file validation/server rejection → success metadata → authorized download; không claim E2EE.
- Owner case list → timeline → halt với Owner step-up ở pre-Approved; Approved race fail409; không Owner approve/death-certificate UI.
- Notification read/read-all → count đúng; security actions thật chỉ sau shared contract/challenge flows đã chốt.

Cross-role release workflow chỉ quan sát status/log projection từ nguồn có quyền; **BLOCKED** full end-to-end nếu FE02/Backend chưa có. Không implement hoặc báo PASS luồng nhận tài sản Beneficiary trong Owner-only plan.

## 7. Security verification tách riêng

Không chạy lại chỉ để viết docs khi source auth chưa đổi. Lệnh giữ để review/remediation sau khi được phép:

```powershell
& 'D:/DigitalVault_LocalTools/node-v24.23.0-win-x64/node.exe' node_modules/vitest/vitest.mjs run --config docs/fe01/security/vitest.security.config.js --reporter=verbose
```

Hiện evidence cũ:3PASS/2RED. Sau bản sửa shared được duyệt, phải có GREEN cho stale refresh sau logout/new login và control parallel refresh vẫn đúng; thêm stale failure không expire phiên mới, stale401 không chạy dưới account mới, same-account re-login không nhận response phiên cũ. Không đổi mechanism/token contract ngoài scope đã thống nhất.

Mock-storage/production-gate kiểm riêng: không có sensitive assets/keys/documents trong localStorage, không log secrets; mock handlers Owner dùng memory, fixture giả. Build production flagfalse không start worker/trả fixture; flagtrue ở production phải bị policy/CI đã approved từ chối. Source hiện chưa có DEV gate đầy đủ: đây là existing finding, không đánh PASS trước remediation. Build output mock-only hiện diện không chứng minh đã deploy; BE encryption/random/magic-byte/audit constraints cần backend tests, không thể chứng minh chỉ qua UI.

## 8. Evidence và exit criteria

Sau mỗi phase lưu report trong docs/fe01/evidence với thời điểm, git head/working-tree, mock/backend mode, commands/exit codes, totals; ảnh dùng fixture đã masked. Không commit private IDE config hoặc credential. Update TEST_REPORT bằng kết quả thực tế, giữ historical baseline để so sánh; không ghi đè evidence cũ mà bỏ mất lỗi.

Owner mandatory chỉ hoàn tất khi route đã cam kết không còn placeholder, design được duyệt, validation/UI states và business rules đã thống nhất, keyboard/5-width browser checks có evidence, full lint/tests/build PASS và các role khác không regression. REAL_API_VERIFIED chỉ sau gate I-AUTH/G-STEPUP/G-CASE-DETAIL/G-DTO/G-CRYPTO đã giải quyết và live tests chạy. Plans/Overview/Should tasks chưa duyệt phải ghi trạng thái cụ thể, không gom thành completed hoặc tự mở rộng scope.

**Trạng thái của plan hiện tại:** DRAFT FOR REVIEW; các ca Owner nghiệp vụ ở trên **NOT RUN / NOT VERIFIED**. Source sản phẩm, workbook, package/lockfile và shared auth không thay đổi bởi tài liệu này.
