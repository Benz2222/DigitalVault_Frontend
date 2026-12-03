> **CURRENT CHECKPOINT · 03/12/2026:** Owner design/implementation được duyệt tại attachment04942e70. Đang làm trên `feature/owner-portal`, base `dfa7af6`, không commit/push/merge/PR. Source đã được triển khai; xem [OWNER_PROGRESS](OWNER_PROGRESS.md) và [OWNER_VERIFICATION_REPORT](OWNER_VERIFICATION_REPORT.md) cho trạng thái thực tế. Shared Notifications chưa tích hợp; Backend thật chưa xác minh. Các bước/gate dưới đây là đặc tả, không tự chứng minh đã hoàn thành.

# Owner Portal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. Kế hoạch đã được user duyệt; thực thi inline theo checkpoint, không khởi động lại task đã kiểm chứng.

**Goal:** Hoàn thiện Owner Portal AeternaVault theo OW-01–OW-11 trong phạm vi được duyệt, có bằng chứng riêng cho UI, MSW và Backend thật.

**Architecture:** Giữ React/JavaScript/Vite/Bootstrap/Axios/AuthProvider hiện có. Các trang, adapters, mocks và styles Owner có ownership riêng; chỉ tích hợp tối thiểu vào App, PortalLayout và mock aggregator. Blueprint Backend là nguồn thiết kế, chưa phải live API; presentation và MSW tiến hành theo contract MOCK_ONLY đã duyệt, integration thật có gate riêng.

**Tech Stack:** React, JavaScript, Vite, Bootstrap, React Bootstrap, Axios, React Router, Lucide React, Vitest, Testing Library, MSW, npm; Windows/PowerShell/IntelliJ IDEA.

**Spec:** [OWNER_DESIGN_SPEC.md](OWNER_DESIGN_SPEC.md), [OWNER_SCOPE.md](OWNER_SCOPE.md), [OWNER_API_CONTRACT.md](OWNER_API_CONTRACT.md), [OWNER_TEST_PLAN.md](OWNER_TEST_PLAN.md). Plan thay thế phần thực thi trong FE01_IMPLEMENTATION_PLAN cũ; không xóa tài liệu lịch sử.

**Status:** APPROVED / IMPLEMENTED WITH RECORDED BLOCKERS. Source và mock checks đã có; trạng thái từng task nằm trong OWNER_TASK_BACKLOG và OWNER_PROGRESS. Các checklist là acceptance spec, không thay bằng chứng chạy thực tế.

## Global Constraints

- Chỉ Owner. Beneficiary Management và Executor Assignment bên trong Owner thuộc scope; bốn portal còn lại, Landing và shared Authentication không thuộc implementation này.
- Branding AeternaVault; UI tiếng Việt, tên code tiếng Anh. Midnight Navy `#0B1220`, Slate `#1E293B`, Champagne Gold `#C8A96B`, Cloud White `#F8FAFC`; Dark Sidebar + Light Workspace chỉ Owner.
- CSS mới scoped `.av-owner` và `.av-owner-modal`; không đổi root tokens/index.css để theme các role khác. Modal qua portal phải có class Owner rõ ràng.
- Không đổi stack/dependencies/lockfile, không sửa shared auth/token contract hay security race trước team approval. Không plaintext secret trong logs, localStorage, URL, notification hoặc mock persisted DB.
- Vault là nhóm tài sản (G2). Asset luôn có vaultId; list/detail không chứa secret. Server mã hóa AES-256-GCM (G1), không claim E2EE. Upload ≤10 MB, PDF/PNG/JPEG/TXT; Backend kiểm magic bytes.
- Allocation Active tổng mỗi asset ≤100%, chính xác tối đa 2 chữ số thập phân; readiness yêu cầu mỗi asset Active đủ 100%, ≥1 asset Active và beneficiary Active. Không client tự gán role Beneficiary.
- Foreign resource → 404, sai role hoặc thiếu step-up → 403 theo blueprint. UI guards không thay Backend authorization; unknown permission/state không cấp mutation/reveal/download.
- Proof of Life mặc định blueprint 90+30 ngày; backend cung cấp settings, deadline, state và transition. Client clock chỉ phục vụ hiển thị, không mở case/phát grant.
- Không commit/push/merge/PR. Branch đề xuất `feature/owner-portal`; chỉ tạo sau xác nhận workflow và local status không bị ảnh hưởng. Không code trên main.
- Không làm lại setup/baseline cũ khi không có thay đổi; baseline 63 tests là mốc lịch sử, không phải số PASS hiện tại nếu chưa chạy lại.

## Nguồn và gate cần quyết định

**G-BASE mới, ưu tiên trước G0/G1:** local behind origin/main 3 commit, có shared UI/notifications branch chưa merge. Chốt base và cách nhận code team trước khi tạo `feature/owner-portal`; không áp plan lên HEAD cũ rồi overwrite code mới. Xem OWNER_REPOSITORY_DELTA. Baseline dưới đây là local, remote runtime chưa kiểm.

Nguồn: `evidence/owner-backlog-extract.json` (workbook SHA-256 `e4d64a086aa160fb1a175a94afbeb90df4377f6eed774109e7c52708fd6736b7`), `backend-api-design.snapshot.md`, `backend-project-requirements.snapshot.md`, `backend-handover-workflow.snapshot.md`. Workbook là backlog, snapshot là blueprint, không chứng minh endpoint đang chạy.

| Gate | Quyết định/bằng chứng trước công việc phụ thuộc | Tiến độ vẫn có thể làm |
| --- | --- | --- |
| G0 | User duyệt Owner spec/prototype/plan; duyệt registry và Owner-only theme | Tài liệu, prototype review |
| G1 | Chốt workflow branch và kiểm tra git status/diff; không ghi đè local | Read-only verification |
| G2 | Đối chiếu yêu cầu thêm/sửa beneficiary với BENOWN-01: khuyến nghị thêm email Active ngay khi phân bổ, sửa allocation; không sửa hồ sơ user khác. Nếu cần CRUD profile riêng, team phải cấp contract mới | List/detail và editor MOCK_ONLY thể hiện khuyến nghị rõ |
| G3 | Chốt Owner step-up request/verify, binding action/resource, TTL và retry/429. Blueprint có secret/halt yêu cầu step-up nhưng chưa có endpoint Owner đầy đủ | UI OTP/mock fixture dán nhãn PROPOSED; không gọi endpoint Beneficiary |
| G4 | Chốt enum/DTO/version header hoặc field, limits, search/pagination và mapping trạng thái giữa API blueprint/workflow | Safe view-model adapters MOCK_ONLY, unknown state read-only |
| G5 | Team xác nhận security settings mutation và shared auth impact | Summary Owner đọc dữ liệu; giữ security finding và RED reproduction |
| G6 | Xác nhận OW-07 Should đưa phase 9; OW-11 Proposed có được xây không; OW-05 chỉ audit | Core Must tiến hành trước |
| G7 | OpenAPI/live test environment, auth base URL/version thống nhất, backend object authorization và FE02 readiness | UI_COMPLETE/MOCK_VERIFIED tách REAL_API_VERIFIED |

Gate chặn đúng hành vi phụ thuộc, không chặn toàn bộ UI vì Backend chưa xong. Mọi MOCK_ONLY capability là fixture/view-model proposal, không trở thành production contract qua việc được render.

## Review Focus

1. Đổi account/logout khi response còn bay: không cho response Owner cũ ghi vào view/draft account mới; test P2.2 và P10.1. Shared refresh race giữ nguyên finding riêng đến khi được duyệt sửa.
2. Allocation đồng thời và rounding: 33.33+33.33+33.34=100.00 hợp lệ; 100.01 hoặc 3 chữ số lẻ bị chặn; 409 refresh matrix, không optimistic thành công (P3.1).
3. Clock lệch ±48 giờ/đổi timezone: không tự chuyển Life/Handover state; dùng response thời gian/server (P5.1).
4. Route vaultId/assetId không khớp, deep link notification cũ: 404 và không flash dữ liệu đã cache; 403 khác rõ (P2.1, P8.1).
5. File giả đuôi PDF, tên dài, request bị hủy: FE báo reject server, giữ context, không duplicate upload hoặc lộ blob URL lâu dài (P6.1).

## File map và interfaces dùng chung

Các file dưới đây là đích dự kiến khi implement, chưa được tạo ở bước tài liệu. Không tạo trước thư mục/components chưa có consumer.

| File/nhóm file | Trách nhiệm |
| --- | --- |
| `src/pages/owner/ownerPages.jsx` | `ownerPages` cho 9 nav path hiện có; `ownerExtraRoutes` cho child/detail; chỉ Owner |
| `src/styles/owner/owner-theme.css`, `assets.css`, `beneficiaries.css`, `executor.css`, `proof-of-life.css`, `documents.css`, `handovers.css`, `supporting.css` | Theme và styles theo module, import qua Owner consumer |
| `src/components/owner/OwnerPageHeader.jsx`, `OwnerStatusBadge.jsx`, `OwnerAsyncState.jsx`, `OwnerTable.jsx`, `OwnerConfirmDialog.jsx`, `OwnerSecureField.jsx` | Foundation thực sự dùng trong phases đầu; compose common AvModal/TextField/Alert |
| `src/hooks/owner/useOwnerResource.js` | Chỉ khi từ consumer thứ hai cần: request cancellation và discard response cũ; không thêm query cache framework |
| `src/callapi/vaultApi.js`, `assetApi.js`, `ownerBeneficiaryApi.js`, `executorAssignmentApi.js`, `proofOfLifeApi.js`, `legalDocumentApi.js`, `ownerHandoverApi.js`, `ownerNotificationApi.js`, `ownerSecurityApi.js`, `ownerActivityApi.js`, `ownerApi.js` | API adapters theo consumer, Axios client hiện có, không rải Axios ở UI |
| `src/callapi/ownerStepUpApi.js` | Adapter PROPOSED chỉ cho Owner reveal/halt sau G3; không sửa login 2FA hoặc dùng challenge login thay proof |
| `src/mocks/ownerDb.js`, `src/mocks/handlers/ownerHandlers.js` | In-memory fixtures có account/vault/asset/allocation/case liên kết; `ownerHandlers` gom module handlers khi module xuất hiện |
| `src/mocks/handlers/{vault,asset,ownerBeneficiary,executorAssignment,proofOfLife,legalDocument,ownerHandover,ownerNotification,ownerSecurity,ownerActivity}Handlers.js` | Tạo dần; cùng ownerDb, permission/404/409 validation thật trong mock, không lưu vào auth localStorage DB |
| `src/App.jsx` | Import owner registry; giữ PAGES/fallback/route behavior bốn role khác |
| `src/components/layout/PortalLayout.jsx` | Additive class chỉ `role === 'Owner'`; không đổi default/behavior các role khác |
| `src/components/common/AvModal.jsx` | Nếu cần: optional className và unique useId; auth consumer giữ default, regression test |
| `src/mocks/handlers.js` | Additive spread ownerHandlers, không rewrite authHandlers |

Frontend proposed common shapes: `PageResult<T>={items:T[],page:number,pageSize:number,totalCount:number}`; `RequestOptions={signal?:AbortSignal}`; `MutationOptions={signal?:AbortSignal,version?:string|number}`. Safe metadata tách khỏi `SecretPayload`; không đưa secret vào list store. Mỗi adapter nhận IDs tường minh, trả data/view model; errors giữ `ApiError.status/data`. `allowedActions` là UI view-model proposal, không giả định field live tồn tại; adapter chỉ bật capability khi server policy/contract được chốt. Opaque versions không chuyển số/tự tăng; không tự phát minh concurrency field cho endpoints chưa xác định.

Mỗi task dưới đây có mapping đủ trong [OWNER_TASK_BACKLOG.md](OWNER_TASK_BACKLOG.md). `A-OW-xx` và `T-OW-xx` đối ứng module OW-xx. Kết thúc task: review diff và bằng chứng; không tự commit.

## Phase 1 — Owner Design System và reusable components

### P1.1 — Shell/theme Owner và route boundary

**Files:** create `src/styles/owner/owner-theme.css`, `src/pages/owner/ownerPages.jsx`; modify `src/components/layout/PortalLayout.jsx`, `src/App.jsx`; test `src/components/layout/ownerBoundary.test.jsx`.

**Interfaces:** `ownerPages: Record<string,ReactElement>`; `ownerExtraRoutes: Array<{path:string,element:ReactElement}>`. App chỉ dùng registry cho Owner; không đổi role priority/home. Shell nhận `.av-owner` khi Owner, còn bốn role giữ class cũ. Proposed overview không đổi home trước approval.

- [ ] RED: test `ownerOnlyThemePreservesFourOtherPortals` assert class Owner có đúng role, authentication/FE02 routing và placeholder chưa triển khai giữ nguyên; child route không thêm sidebar entry.
- [ ] Run `npm run test -- src/components/layout/ownerBoundary.test.jsx` → FAIL vì boundary mới chưa có.
- [ ] Implement additive class/registry/CSS scoped; không sửa index.css root variables.
- [ ] GREEN cùng command; browser keyboard drawer + 360/390/768/1024/1440. `npm run lint`, `npm run test`, `npm run build` → PASS; review auth/other-role screenshots.

### P1.2 — States, table, confirmation và masking

**Files:** trước hết reuse `src/components/common/{PageHeader,StatusBadge,DataTable,ConfirmModal}.jsx` từ base chứa shared branch đã được team chấp thuận. Không tạo OwnerPageHeader/OwnerStatusBadge/OwnerTable chỉ mirror props. Chỉ create OwnerAsyncState/OwnerSecureField hoặc consumer thiếu thực tế; test `src/components/owner/ownerFoundation.test.jsx`; modify AvModal additive nếu consumer cần className/useId và team đồng ý. File map Owner* phía trên là fallback proposal trước fetch, không lệnh tạo duplicate.

**Interfaces:** reuse PageHeader `{title,subtitle,actions}`; StatusBadge `{status,label,tone}`; DataTable với caption/columns/rows/rowKey/async states/pagination của branch; ConfirmModal `{show,onHide,onConfirm,title,message,loading,...}`. Chi tiết props trong OWNER_REPOSITORY_DELTA. Chỉ thêm `OwnerAsyncState({status,error,onRetry,emptyMessage,children})` khi vùng không phải bảng cần; `OwnerSecureField({maskedValue,onRequestReveal,revealedValue,onHide})` cho capability Owner. Revealed value chỉ memory, optional callback không cấp quyền. Map totalCount→pagination.total ở adapter, không sửa shared model tùy ý.

- [ ] RED: table caption/headers; loading/empty/error/retry; cancel không mutation; busy double-click chỉ 1 callback; masked mode không secret trong text/title/aria; đóng modal xóa reveal. Auth modal title IDs không trùng.
- [ ] `npm run test -- src/components/owner/ownerFoundation.test.jsx` → FAIL.
- [ ] Implement tối thiểu theo consumer assets; không generic schema/table engine.
- [ ] GREEN targeted và full lint/test/build; keyboard/focus/contrast/modal scope checks. Phase acceptance: Owner theme không lan sang Auth/Landing/bốn role.

## Phase 2 — Assets và Vault lifecycle

### P2.1 — Vault CRUD/readiness, asset list/detail và safe routes

**Files:** create `VaultsPage.jsx`, `VaultDetailsPage.jsx`, `AssetsPage.jsx`, `AssetDetailsPage.jsx` trong `src/pages/owner/`; `vaultApi.js`, `assetApi.js`, `ownerDb.js`, `vaultHandlers.js`, `assetHandlers.js`, `ownerHandlers.js`, `assets.css`; modify owner registry và handler aggregator; test `src/pages/owner/vaultsAndAssets.test.jsx`.

**Interfaces:** `listVaults(query,options)->PageResult<SafeVault>`; `getVault(vaultId,options)`; `createVault({name,description},options)`; `updateVault(vaultId,input,mutationOptions)`; `removeVault(vaultId,mutationOptions)`; `getVaultReadiness(vaultId,options)`; `activateVault(vaultId,mutationOptions)`; `listAssets(vaultId,query,options)`; `getAsset(vaultId,assetId,options)`. SafeAsset chỉ metadata/hasSecret/summary.

- [ ] RED: list/detail không secret; URL filter/page khôi phục khi Back; late response bị bỏ; vault/asset mismatch/foreign 404, wrong role 403; unknown state read-only. Vault soft-delete confirm và 409 khi có case; readiness 422 hiển thị checklist, không activate local; NO_ELIGIBLE_EXECUTOR giữ Draft.
- [ ] `npm run test -- src/pages/owner/vaultsAndAssets.test.jsx` → FAIL.
- [ ] Implement O01L/D và proposed O01-VL/VD dưới `/owner/assets/vaults` và `/owner/assets/vaults/:vaultId`; detail asset đề xuất `/owner/assets/vaults/:vaultId/assets/:assetId`, chờ G0. Assets list có vault selector rõ, không global flatten API giả. Soft delete không permanent delete.
- [ ] GREEN; mock seed có allocations đầy đủ cho readiness scenarios. Phase 2 chứng minh checklist/activation với seed, **acceptance tạo asset rồi phân bổ đủ 100% deferred tới P3.1**, không phụ thuộc implementation UI phase 3 để hoàn thành list/readiness. Full checks/review.

### P2.2 — Asset create/edit wizard và secret step-up

**Files:** create `AssetWizardPage.jsx`, `src/components/owner/AssetForm.jsx`, `OwnerStepper.jsx`, `OwnerStepUpDialog.jsx`, `src/callapi/ownerStepUpApi.js`; extend assetApi/handler; test `src/pages/owner/assetWizard.test.jsx`, `src/pages/owner/ownerStepUp.test.jsx`.

**Interfaces:** `createAsset(vaultId,input,options)`; `updateAsset(vaultId,assetId,input,mutationOptions)`; `removeAsset(vaultId,assetId,mutationOptions)`; `getAssetSecret(vaultId,assetId,stepUpProof,options)`; proposed `requestOwnerStepUp({action,resourceId},options)` / `verifyOwnerStepUp({challengeId,code},options)` returning scoped transient proof, exact production DTO gated G3.

- [ ] RED: required name/category/vault and approved category fields; wizard Back retains memory draft; 409/network preserve draft; cancel dirty confirm; double-submit once; account switch/logout drops old response/draft. Server-managed noneditable vault blocks mutation. Confirm soft delete withdraws allocation per response.
- [ ] RED secret: metadata navigation never fetches `/secret`; click reveal then OTP mock; failed/expired/429 step-up no plaintext; hide/close/navigation/logout clears; no sessionStorage/localStorage/log exposure. Login 2FA is not Owner action proof.
- [ ] Run `npm run test -- src/pages/owner/assetWizard.test.jsx src/pages/owner/ownerStepUp.test.jsx` → FAIL; implement minimal adapter/mock/UI → GREEN. G3 missing: mark secret real integration BLOCKED, render mock flow explicitly.
- [ ] Wizard review states allocation not yet completed and links to phase-3 management after save; do not claim ready. Final edit/assignment acceptance after P3.1; browser five widths, full checks/review.

## Phase 3 — Beneficiary Management trong Owner

### P3.1 — Allocation matrix, add by email, update/revoke

**Files:** create `src/pages/owner/BeneficiariesPage.jsx`, `src/components/owner/AllocationEditor.jsx`, `BeneficiaryDetails.jsx`, `src/callapi/ownerBeneficiaryApi.js`, `ownerBeneficiaryHandlers.js`, `beneficiaries.css`, `src/utils/owner/allocationPercent.js`; test `src/pages/owner/beneficiaries.test.jsx`, `src/utils/owner/allocationPercent.test.js`.

**Interfaces:** `listVaultBeneficiaries(vaultId,options)`; `getAllocationMatrix(vaultId,options)`; `allocateAsset(vaultId,assetId,{email,percentage},options)`; `allocateVault(vaultId,{email,percentage},options)`; `updateAllocation(vaultId,allocationId,input,mutationOptions)`; `revokeAllocation(vaultId,allocationId,mutationOptions)`; `removeVaultBeneficiary(vaultId,beneficiaryId,mutationOptions)` only confirmed Should. `parsePercentageToBasisPoints(text)->number|null` accepts exact decimal, not binary float summing.

- [ ] RED: Active existing email only, reject self/unregistered/inactive; multiple beneficiaries supported; 33.33+33.33+33.34=10000 basis points; >10000/3 decimals invalid. 409 concurrent change preserves input and reloads totals; client preview not server authority. Bulk vault allocation shows impacted assets and atomicity per approved contract, never loops partial requests silently.
- [ ] `npm run test -- src/pages/owner/beneficiaries.test.jsx src/utils/owner/allocationPercent.test.js` → FAIL.
- [ ] Implement G2 approved flow; “thêm” creates allocation relationship, “cập nhật” edits allocation, no cross-user profile editor. Confirm revoke/removal; removal scope explains all related allocations if approved. Role assignment stays server-side.
- [ ] GREEN; repeat phase-2 create→allocate→readiness→activate with response. Assert readiness 100%, Active beneficiary and server executor result; browser + full checks/review. No Beneficiary Portal code.

## Phase 4 — Executor Assignment trong Owner

### P4.1 — Nominate, authorization display, revoke và hướng dẫn

**Files:** create `ExecutorAssignmentPage.jsx`, `ExecutorAssignmentDetails.jsx`, `HandoverInstructionsForm.jsx` dưới Owner; `executorAssignmentApi.js`, `executorAssignmentHandlers.js`, `executor.css`; test `src/pages/owner/executorAssignment.test.jsx`.

**Interfaces:** `listEligibleExecutors(vaultId,query,options)`; `getExecutorAssignment(vaultId,options)`; `nominateExecutor(vaultId,{executorUserId},options)`; `revokeExecutor(vaultId,mutationOptions)`; `saveVaultHandoverInstructions(vaultId,{instructions},options)`; `saveAssetHandoverInstructions(vaultId,assetId,{instructions},options)` (Should confirmed). Permission display is server policy, not arbitrary checkbox grants.

- [ ] RED: eligible candidates no email/phone leakage; candidate loses eligibility → 422; nominate/revoke confirm/cancel; stale assignment 409; Active revoke response shows replacement selected by **server**, no Math.random/client selection. NO_ELIGIBLE_EXECUTOR response does not show success. Missing capability disables action, executor role alone never reveals Owner secrets.
- [ ] `npm run test -- src/pages/owner/executorAssignment.test.jsx` → FAIL; implement → GREEN.
- [ ] Explain PendingAcceptance/Active/history mapping from response. Instructions private Owner input, not permission grants; server controls encryption/Executor read condition. Full checks/review, no Executor workspace implementation.

## Phase 5 — Proof of Life

### P5.1 — Life Check Workspace

**Files:** create `ProofOfLifePage.jsx`, `LifeCheckSettings.jsx`, `OwnerTimeline.jsx`; `proofOfLifeApi.js`, `proofOfLifeHandlers.js`, `proof-of-life.css`; test `src/pages/owner/proofOfLife.test.jsx`.

**Interfaces:** `getProofOfLife(options)`; `updateProofOfLifeSettings({intervalDays,graceDays},mutationOptions)`; `confirmProofOfLife(options)`; `OwnerTimeline({events})`. API return state/deadlines treated authoritative; fallback defaults displayed as mock 90/30 only, not invented live policy limits.

- [ ] RED: Active/Warning/Triggered/unknown fixtures, defaults 90+30, validation from rules, last/next/deadline response; success refreshes lastConfirmedAt/nextDueAt. Fake client clock ±48h never changes state, opens case or unlocks. Duplicate click once; 409 reload; API failure no false confirmation.
- [ ] `npm run test -- src/pages/owner/proofOfLife.test.jsx` → FAIL; implement → GREEN.
- [ ] Browser response due/overdue copy never declares death; timeline shows checks→grace→review, no approval or release command. History only if confirmed API; do not synthesize history from timer. Full checks/review.

## Phase 6 — Legal Documents

### P6.1 — Asset documents and legal tab

**Files:** create `LegalDocumentsPage.jsx`, `OwnerFileUploader.jsx`, `DocumentMetadata.jsx`; `legalDocumentApi.js`, `legalDocumentHandlers.js`, `documents.css`; test `src/pages/owner/legalDocuments.test.jsx`.

**Interfaces:** `listAssetDocuments(vaultId,assetId,options)`; `uploadAssetDocument(vaultId,assetId,file,{documentType},{signal,onProgress})`; `downloadAssetDocument(vaultId,assetId,documentId,options)->Blob`; `removeAssetDocument(...)` only approved action; `OwnerFileUploader({accept,maxBytes,progress,error,onFileSelected,disabled})`. Aggregate tab is frontend scoped view, not invented global documents endpoint.

- [ ] RED: PDF/PNG/JPEG/TXT; boundary 10 MB accepted, larger rejected before request (exact byte definition confirm G4); Will/OwnershipProof/Other metadata; spoofed PDF server reject; upload abort/failure/retry no duplicate success; 403/404 download no content; long names, rejected MIME and progress; URL.revokeObjectURL on cleanup.
- [ ] `npm run test -- src/pages/owner/legalDocuments.test.jsx` → FAIL; implement → GREEN.
- [ ] Proposed `/owner/assets?tab=documents` filters vault/asset explicitly; asset detail documents tab shares consumer. Copy “mã hóa phía máy chủ”, no E2EE/signature-valid badge without proof. Browser mock synthetic files only; full checks/review.

## Phase 7 — Owner Handover Management

### P7.1 — List/detail/timeline và halt trước Approved

**Files:** create `OwnerHandoversPage.jsx`, `OwnerHandoverDetailsPage.jsx`; `ownerHandoverApi.js`, `ownerHandoverHandlers.js`, `handovers.css`; reuse OwnerStepUpDialog/Timeline; test `src/pages/owner/handovers.test.jsx`.

**Interfaces:** `listOwnerHandovers(query,options)`; `getOwnerHandover(caseId,options)`; `getOwnerHandoverTimeline(caseId,options)`; `haltOwnerHandover(caseId,{stepUpProof},mutationOptions)`. Detail/timeline route/DTO scope must be Owner-safe, excludes Executor/Verifier conversation and death-certificate uploads.

- [ ] RED: owned-only list/detail 404 foreign; status adapter handles source enum differences/unknown read-only. Halt available only backend-authorized pre-Approved state; step-up required; cancel zero mutation; late transition to Approved → 409/403, no local Cancelled. Success response Cancelled then refetch ProofOfLife; no client grant/release.
- [ ] `npm run test -- src/pages/owner/handovers.test.jsx` → FAIL; implement → GREEN using G3 MOCK_ONLY proof until production endpoint exists.
- [ ] No approve/reject/upload-death-certificate/open-case/complete controls. Timeline Owner lens only; mock cross-role status fixtures are inputs, not FE02 module implementation. Full checks/review.

## Phase 8 — Notifications và Security

### P8.1 — Owner notifications

**Reuse gate sau fetch:** nếu base nhận `fe/notifications-and-core-ui`, dùng `src/pages/common/NotificationsPage.jsx` với role Owner, `notificationApi.js`/handlers/formatters hiện có; không create bản OwnerNotificationsPage duplicate theo file proposal phía dưới. Task thực chất review Owner lens/theme/states/tests và contract adapter. I-NOTIFY: PATCH/response branch khác POST/204 blueprint, phải team chốt trước đổi service chung. Nếu branch chưa vào base, thống nhất dependency delivery, không tự fork implementation bốn role.

**Files:** create `OwnerNotificationsPage.jsx`; `ownerNotificationApi.js`, `ownerNotificationHandlers.js`, `supporting.css`; test `src/pages/owner/notifications.test.jsx`.

**Interfaces:** `listOwnerNotifications(query,options)`; `getOwnerUnreadCount(options)`; `markOwnerNotificationRead(id,options)`; `markAllOwnerNotificationsRead(options)`; detail from safe list DTO unless Backend adds detail endpoint.

- [ ] RED: list/filter/page/empty/error; read once decrements count only after response, 409/refetch safe; no secret or durable token in notification; internal deep link re-fetches permissions, foreign asset → 404 without stale content. No external URL execution.
- [ ] `npm run test -- src/pages/owner/notifications.test.jsx` → FAIL; implement → GREEN. REST/manual refresh, no assumed WebSocket. Browser + full checks/review.

### P8.2 — Security summary và approved capabilities

**Files:** create `OwnerSecurityPage.jsx`, `OwnerSecuritySummary.jsx`; `ownerSecurityApi.js`, `ownerSecurityHandlers.js`; test `src/pages/owner/security.test.jsx`; existing security regression under `docs/fe01/security/` read-only unless separate team-approved remediation task.

**Interfaces:** `getOwnerSecuritySummary(options)` derived from verified profile/security responses; after G5 only `changeOwnerPassword({currentPassword,newPassword},options)`, `getOwnerSessions(options)`, `revokeOwnerSession(id,options)` and TOTP setup/enable/disable adapters exact blueprint confirmed. Password/QR/recovery codes memory only, one-time codes not cached.

- [ ] RED: unknown 2FA not green “đã bật”; unsupported action explains blocked contract; conditional mutation tests current password/code validation, 403/429, recovery codes once, cancel no mutation, session revoke affects specified response only; no request to shared auth migration guessed `/api/v1`.
- [ ] `npm run test -- src/pages/owner/security.test.jsx` → FAIL; implement summary/mock; mutations only G5 approved → GREEN.
- [ ] Shared refresh race remains known RED release prerequisite and team-owned remediation; don't hide/skip it or claim fixed. Auth baseline and four-role smoke mandatory; full checks/review.

## Phase 9 — Chức năng được xác nhận sau core

### P9.1 — Activity/access logs (OW-07 Should, OWN-5)

**Files:** create `OwnerActivityLogPage.jsx`; `ownerActivityApi.js`, `ownerActivityHandlers.js`; test `src/pages/owner/activityLog.test.jsx`.

**Interfaces:** `listMyActivity(query,options)` and `listVaultAccessLog(vaultId,query,options)` are separate sources/tabs. Query page≥1, pageSize 1–100, default20 per blueprint; server filter dates/action.

- [ ] RED: own actor activity differs from other actors accessing owned vault; no global admin logs; foreign vault404; date/filter resets page; secret scrubbed; request race discarded.
- [ ] `npm run test -- src/pages/owner/activityLog.test.jsx` → FAIL; implement after G6 classification confirmation → GREEN; full checks/review. Source Should is not deleted/out-of-scope; promote earlier only by explicit decision.

### P9.2 — Plans audit and proposed Overview decision

**Files:** plan audit recorded in `OWNER_API_CONTRACT.md`/backlog; if OW-11 approved create `OwnerOverviewPage.jsx`, `ownerApi.js`, `ownerOverviewHandlers.js`, test `src/pages/owner/overview.test.jsx`.

**Interfaces:** `getOwnerOverview(options)` only approved dashboard DTO or explicit mock derived from same ownerDb; no synthetic money/chart. Plans has no payment/subscription/pricing mutation without team contract.

- [ ] Audit OW-05 against evidence: no plan/payment APIs confirmed. Mark route documented blocked/unavailable state, not “implemented payment”. Record team decision.
- [ ] If OW-11 accepted, RED `overviewCountsMatchSource` checks assets/beneficiaries/executor/life/notifications/partial error and no secrets; `npm run test -- src/pages/owner/overview.test.jsx` → FAIL → implement → GREEN. Otherwise task stays Proposed, not mandatory completion blocker.
- [ ] Do not change Owner default home or navigation until explicit approval; full checks/review for accepted UI only.

## Phase 10 — Real integration, testing, review và polish

### P10.1 — Contract/live adapters and security release gates

**Files:** affected `src/callapi/*` adapters, module handlers/tests; create `src/callapi/ownerContracts.test.js` and update Owner reports/evidence. No blanket rewrite authApi/axiosClient.

- [ ] With G7, RED contract tests assert actual `/api/v1` path/base selection, DTO/page totalCount, enum mapping, 400/401/403/404/409/422/429/5xx, cancellation, step-up proof and object ownership. Blueprint `/api/v1` differs from current auth `/api/auth`; agree migration/version strategy first, not change global base silently.
- [ ] `npm run test -- src/callapi/ownerContracts.test.js` → FAIL → adapt one module → GREEN; then affected feature tests. Version/permission unknown fail closed.
- [ ] Live staging two Owners: foreign vault/asset/doc/case404, wrong-role403, stale-version409, parallel allocation sum, no secret list, step-up expiry, magic-byte rejection, backend life transition. Synthetic data only. Missing Backend stays BLOCKED; mock PASS cannot replace.
- [ ] Run existing refresh race reproduction and record expected RED separately; remediation only team-approved change, with independent review. Verify production mocks/service worker behavior and sensitive storage boundaries before release.

### P10.2 — Browser acceptance, independent review và final report

**Files:** evidence and Owner status documents; source only targeted polish fixes.

- [ ] Requesting Code Review: fresh reviewer checks Owner diff/callers/tests/contracts/other-role boundaries; use Receiving Code Review for feedback, diagnose failures before patching. No automatic commits.
- [ ] `npm run lint` → exit0; `npm run test` → all intended tests passed, no removed/skipped baseline tests; `npm run build` → exit0. Record passed/failed/skipped and existing defects separately.
- [ ] `npm run dev` actual URL from Vite (expected localhost:50808); browser Owner scenarios vault→asset→allocation→readiness, executor revoke, life confirm, docs, handover halt, notifications/security. Console/network checked. Five widths 360/390/768/1024/1440; keyboard, focus, 200% zoom, long Vietnamese text/files.
- [ ] Smoke Landing/login/register/OTP/forgot/2FA and unchanged four portals; no Beneficiary Portal acceptance feature claims. Cross-role full pipeline BLOCKED unless FE02 and BE have separately supplied working flows.
- [ ] `git diff --check`, `git status --short --branch`, list files. Report each OW module `UI_COMPLETE`, `MOCK_VERIFIED`, `REAL_API_VERIFIED` independently plus PASS/FAIL/PARTIAL/BLOCKED/NOT VERIFIED. Screenshots from product runtime, not prototype acceptance substitution.

## Phase exit và quyền thực thi

### Assertion contracts cho RED tests

Các tên test/assertion sau là phần bắt buộc của RED step tương ứng, ngoài các scenario ở task. `screen` là Testing Library; request counters/safe fixture là biến được test thiết lập qua MSW, không production helper. Chạy command task trước implementation phải FAIL vì behavior chưa có, sau implementation phải PASS; một import failure ban đầu không đủ để thay thế assertion behavior.

| Task | Tên `it(...)` | Assertion tối thiểu trong scenario đã mô tả |
| --- | --- | --- |
| P1.1 | `ownerOnlyThemePreservesFourOtherPortals` | `expect(ownerShell).toHaveClass('av-owner'); expect(otherRoleShell).not.toHaveClass('av-owner')` |
| P1.2 | `cancelDoesNotMutateAndMaskedFieldHasNoPlaintext` | `expect(mutationCount).toBe(0); expect(screen.queryByText('mock-secret-fixture')).not.toBeInTheDocument()` |
| P2.1 | `foreignAssetReturns404WithoutPreviousMetadata` | `expect(lastStatus).toBe(404); expect(screen.queryByText('Old owner asset')).not.toBeInTheDocument()` |
| P2.1 | `activationWithoutEligibleExecutorStaysDraft` | `expect(lastStatus).toBe(422); expect(vault.status).toBe('Draft')` |
| P2.2 | `duplicateSubmitCreatesOneAsset` | `expect(createRequestCount).toBe(1)` |
| P2.2 | `expiredOwnerStepUpNeverFetchesSecret` | `expect(secretRequestCount).toBe(0); expect(screen.queryByText('mock-secret-fixture')).not.toBeInTheDocument()` |
| P3.1 | `percentagesUseExactBasisPoints` | `expect(['33.33','33.33','33.34'].map(parsePercentageToBasisPoints).reduce((a,b)=>a+b,0)).toBe(10000); expect(parsePercentageToBasisPoints('33.333')).toBeNull()` |
| P3.1 | `allocationConflictDoesNotShowSuccess` | `expect(lastStatus).toBe(409); expect(screen.queryByRole('status', {name:'Đã lưu phân bổ'})).not.toBeInTheDocument()` |
| P4.1 | `activeRevokeRendersServerReplacement` | `expect(renderedExecutorId).toBe(serverReplacementId); expect(clientRandomSpy).not.toHaveBeenCalled()` |
| P5.1 | `clientClockDoesNotTriggerHandover` | `expect(openCaseRequestCount).toBe(0); expect(renderedLifeStatus).toBe(serverLifeStatus)` |
| P6.1 | `serverRejectsSpoofedPdfWithoutUploadSuccess` | `expect(lastStatus).toBe(422); expect(successfulUploadCount).toBe(0)` — mock 422 là error fixture, exact live rejection code theo G4 |
| P7.1 | `approvedCaseNeverSendsOwnerHalt` | `expect(haltRequestCount).toBe(0)` |
| P7.1 | `haltConflictDoesNotCancelCaseLocally` | `expect(lastStatus).toBe(409); expect(renderedCaseStatus).toBe('Approved')` |
| P8.1 | `readNotificationUpdatesCountFromResponse` | `expect(renderedUnreadCount).toBe(serverUnreadCount)` |
| P8.2 | `unknownTwoFactorStatusDoesNotClaimEnabled` | `expect(screen.queryByText('2FA đã bật')).not.toBeInTheDocument()` |
| P9.1 | `activityAndVaultAccessUseDifferentScopes` | `expect(activityActorIds).toEqual([ownerId]); expect(vaultAccessVaultIds.every(id=>id===ownedVaultId)).toBe(true)` |
| P9.2 | `overviewCountsMatchSource` | `expect(renderedAssetCount).toBe(safeFixture.assets.length)` |
| P10.1 | `ownerAdapterPreservesScoped404` | `await expect(getAsset(foreignVaultId,foreignAssetId,{})).rejects.toMatchObject({status:404})` |

Mỗi phase ghi Scope/Dependencies/Tasks/Acceptance/Tests/Review/Verification vào backlog; chỉ chuyển khi acceptance đạt hoặc blocker cụ thể đã ghi. UI_COMPLETE cần màn thật không placeholder cho mandatory đã cam kết, validation/all states/accessibility/responsive; MOCK_VERIFIED cần MSW + browser/test evidence; REAL_API_VERIFIED cần live Backend permission/state/file/security scenarios. Không cộng các mức này thành “production complete”.

Trước implementation: duyệt design/prototype/plan, giải quyết G2/G3/G5/G6 theo phạm vi phase, kiểm tra branch/local diff. Chọn native execution trong chat hiện tại nếu không cần song song; chỉ delegate các module độc lập khi được phép, không sửa chung file hoặc contract chưa chốt. Sau approval triển khai liên tục theo phase, không hỏi lại quyết định kỹ thuật nhỏ.

## Self-review

OW-01–11 đều có task và API/test mapping; vault Must/soft-delete/readiness, step-up secret/halt, asset/vault allocation, Owner instructions và activity Should đều có đích. Không có task xây Beneficiary/Executor/Verifier/Admin workspace. Phase2 không phụ thuộc UI phase3: readiness dùng seed, end-to-end allocation acceptance deferred có ghi rõ. Năm Review Focus có test owner tương ứng. Tất cả signatures là frontend proposal tới khi contract duyệt; draft chưa được execute và không chứa commit step trái quyền user.
