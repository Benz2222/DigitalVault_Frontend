> **03/12/2026 REMOTE CONTRACT UPDATE:** The document below is the retained FE blueprint.
> For actual deployed production paths/DTOs use [FE_BE_CONTRACT_MAPPING](FE_BE_CONTRACT_MAPPING.md)
> and the pinned deployed OpenAPI snapshot. In particular readiness/activation/executor
> mutations/step-up/halt/notifications here are not deployed. Never implement them in
> Real Mode from this blueprint. Mock retains its labeled legacy workflow.


> **CURRENT CHECKPOINT · 03/12/2026:** Owner design/implementation được duyệt tại attachment04942e70. Đang làm trên `feature/owner-portal`, base `dfa7af6`, không commit/push/merge/PR. Source đã được triển khai; xem [OWNER_PROGRESS](OWNER_PROGRESS.md) và [OWNER_VERIFICATION_REPORT](OWNER_VERIFICATION_REPORT.md) cho trạng thái thực tế. Shared Notifications chưa tích hợp; Backend thật chưa xác minh. Các bước/gate dưới đây là đặc tả, không tự chứng minh đã hoàn thành.

# Owner API Contract — AeternaVault

## Final-audit implementation notes — MOCK_ONLY

Owner uses existing Axios, with /api/v1 only per Owner request. No shared auth path,
interceptor or token-storage migration. Additional read helpers assetOptions/caseOptions
collect existing paginated responses; they are not new backend endpoints.

`responseDeadlineAt`/`serverNow`, page wrappers, access `actorName`/safe `resourceName`,
candidate/history projections and validation limits remain MOCK_ONLY until OpenAPI
confirmation. Access events default empty in memory and are filtered by validated vault;
synthetic populated tests do not prove real other-role audit producers.

Unknown asset status permits no edit/remove/allocation/upload. Detail/document state is
bound to owner/vault/path/asset; pending files/confirmations cannot follow a new target.
Downloads carry AbortSignal and discard late responses on navigation/logout/expiration.
Step-up secret/halt remain blocked. See OWNER_DEPENDENCY_HANDOVER.md for exact gaps.

**WORKING CONTRACT — BLUEPRINT / MOCK_ONLY, LIVE UNVERIFIED.** Phạm vi thay thế FE01 cũ: **chỉ Vault Owner**, bao gồm quản lý người thụ hưởng/người thi hành trong Owner Portal; không triển khai Beneficiary, Executor, LegalVerifier hoặc Admin Portal. Đây là contract đối chiếu để review, không phải xác nhận backend đã vận hành.

## 1. Nguồn và mức độ kiểm chứng

| Nguồn | Định danh đã đọc | Cách dùng |
|---|---|---|
| User scope Owner-only | Attachment `1abf95cd-8d76-4a2f-81b5-eed8352c9ff9/Pasted text.txt`, OW-01…OW-11 | Phạm vi giao việc mới nhất; ưu tiên hơn plan Owner + Beneficiary cũ |
| Workbook | `SWP391_Backlog (1).xlsx`, SHA256 `e4d64a086aa160fb1a175a94afbeb90df4377f6eed774109e7c52708fd6736b7`; [extraction](evidence/owner-backlog-extract.json), sheet `Backlog` | Tham chiếu đúng hàng/cell; không sửa workbook hoặc đổi status Done |
| [API blueprint](https://github.com/Benz2222/DigitalVault_Backend/blob/main/docs/architecture/api-design.md) | [Snapshot](evidence/backend-api-design.snapshot.md), file blob SHA `b3369f776f9f4c9605ffff0525fc4b248c68a91f` | §§1,3–7.1,9a,11,13; header ghi Approved 01/12/2026 và **chưa implement controller/API** |
| [Project requirements](https://github.com/Benz2222/DigitalVault_Backend/blob/main/docs/requirements/project-requirements.md) | [Snapshot](evidence/backend-project-requirements.snapshot.md), file blob SHA `c9226136bbf00e85fc10e6b6284cfd22c71fb81d` | OWN-1…6, G1/G2, hướng dẫn bàn giao EXE-2 |
| [Handover workflow](https://github.com/Benz2222/DigitalVault_Backend/blob/main/docs/architecture/handover-workflow.md) | [Snapshot](evidence/backend-handover-workflow.snapshot.md), file blob SHA `dc6f9d7eb1e2337de5b2de1b6bd568efb2cde282` | Q3/Q4, §§3–5,9,11: eligibility, random assignment, halt, defaults |

Các SHA trên là **file blob SHA**, không phải commit SHA; URL nguồn dùng branch `main` có thể thay đổi. Snapshot là bằng chứng đã đọc ở lần đối chiếu này, không bảo đảm endpoint hiện đang chạy.

- **SOURCED_BLUEPRINT**: method/path/rule có trong nguồn trên, đủ làm cơ sở draft service và MSW sau khi thiết kế/plan được duyệt. Không đồng nghĩa live controller/OpenAPI đã khớp.
- **MOCK_ONLY / PROPOSED**: projection, enum hoặc field phục vụ UI chưa có DTO cụ thể; chỉ fixture giả, giữ memory, nhãn mock rõ ràng. Không trình bày thành API production.
- **LIVE_VERIFIED**: phải có backend build/environment, response/schema thực tế và test quyền đã chạy. **Chưa có endpoint Owner nào được gắn trạng thái này**.
- **BLOCKED_CONFIRMATION**: nguồn chưa đủ hoặc mâu thuẫn; UI có thể dựng bố cục/read-only state và MSW riêng, nhưng thao tác thật chờ Backend/team chốt.

## 2. Quy ước chung và gate tích hợp

**I-NOTIFY / G-BASE mới sau fetch:** branch `origin/fe/notifications-and-core-ui`79e2aa4 có notificationApi/shared NotificationsPage chưa vào local main/origin main. Branch dùng PATCH read/read-all và `{items,total,unreadCount,...}`; blueprint POST204/totalCount. Chốt adapter/phương thức cùng team trước sửa shared services; không tự triển khai Owner copy. Base dfa7af6 đã chuyển sang Login/Register pages; Owner giữ nguyên shared Authentication này. Chi tiết refs/interfaces trong OWNER_REPOSITORY_DELTA; remote runtime NOT VERIFIED.

**SOURCED_BLUEPRINT — api-design §1:** base path `/api/v1`; JSON camelCase; GUID route IDs; upload multipart; download stream với `Content-Disposition: attachment`; actor từ JWT `sub`. Không gửi `ownerId` hoặc `uploadedBy` để tự nhận quyền. `executorUserId` ở nominate là người được chọn, không phải actor.

Phân trang: `page >= 1` default 1, `pageSize` 1–100 default 20, response `{ items, page, pageSize, totalCount }`. Chỉ gửi query whitelist endpoint. Không tự gửi `search`, `sort`, date-filter hoặc category khi nguồn endpoint chưa mô tả. Cấu trúc row DTO phần lớn chưa được liệt kê; không coi tên field UI đề xuất là schema BE.

Concurrency: resource có `ConcurrencyStamp` trả `version` chuỗi Guid; PUT/PATCH mang `version` theo request đã mô tả. Không tự thêm body cho DELETE hoặc POST khi blueprint chưa ghi. POST transition gọi sai trạng thái/lặp trả 409 `INVALID_STATE`; workflow có thể dùng `HANDOVER_INVALID_STATE` theo workbook hàng 47 — cần BE chốt code chính xác.

| HTTP/error | Xử lý Owner UI | Nguồn |
|---|---|---|
| 400 | Validation hình thức, giữ form; render field errors nếu có | §1 |
| 401 | Dùng session flow hiện có; không lộ dữ liệu còn giữ trên UI sau hết phiên | §1 |
| 403 | Sai role hoặc thiếu step-up; phân biệt theo `code` đã xác nhận, không đoán từ mọi 403 | §1 |
| 404 | Không tồn tại **hoặc không thuộc quyền**; không tiết lộ resource của Owner khác | §1, Backlog F24 |
| 409 | Conflict/version/workflow; tải lại trạng thái trước thao tác tiếp, không retry mutation mù | §1, F27,F47 |
| 413 / 415 | File quá lớn / sai loại; không báo upload thành công | §1, F25 |
| 422 | Business rule: allocation/readiness/no eligible executor; hiển thị lý do/checklist được BE trả | §1,F23,F38 |
| 429 | Rate limit; hiển thị thử lại theo response được xác nhận | §1 |
| Network/timeout | Error + retry đọc; mutation cần kiểm tra kết quả trước gửi lại | Client hiện có, HTTP behavior đề xuất |

ProblemDetails blueprint: `{ type, title, status, code, traceId, errors? }`; giá trị field/shape của `errors` chưa có schema chi tiết. Không log response có secret/token. Success 200/201/204 theo endpoint thực tế; blueprint chỉ chốt một số status, không tự định nghĩa tất cả mutation trả body.

**Integration gate I-AUTH:** source FE hiện dùng base `/api`, `/auth/me`, `/auth/refresh-token`, register request/confirm và `TokenDto`; blueprint dùng `/api/v1/me`, `/auth/refresh`, register/verify-email và `TokenResponse`. Chỉ đổi `VITE_API_BASE_URL` sang `/api/v1` không giải quyết mismatch. Giữ `axiosClient`, `AuthProvider`, token storage và tests hiện tại; Owner services tiếp tục dùng client sau khi Backend/FE02 chốt adapter/path/DTO/token/session semantics. Không tự tạo client thứ hai để bypass refresh, không sửa auth nhằm làm prototype chạy. [Security finding](SECURITY_FINDINGS.md) và hai regression RED giữ riêng.

## 3. A-OW-01 — Tài sản số và vòng đời kho

**Mapping:** OW-01; Backlog `A22:K24` (VAULT-01, VAULT-02, ASSET-01), OWN-1; api-design §§5–6; workflow §4.3. Views: `vaults`, `vault-detail`, `assets`, `detail`, `wizard`. Hai view kho là bổ sung cần thiết cho Must rows 22–23; production route mới vẫn PROPOSED đến khi plan được duyệt.

Theo P2.1 của [implementation plan](OWNER_IMPLEMENTATION_PLAN.md), UI routes đề xuất là `/owner/assets/vaults`, `/owner/assets/vaults/:vaultId` và `/owner/assets/vaults/:vaultId/assets/:assetId`. Đây là route FE **chưa đăng ký**, không phải API path; API vẫn dùng cấu trúc `/api/v1/vaults/...` bên dưới. Prototype HTML dùng view keys để review, không chứng minh registry production đã tồn tại.

Mọi path dưới đây có prefix `/api/v1` và trạng thái **SOURCED_BLUEPRINT**, chưa LIVE_VERIFIED.

| Method/path | Request đã có trong nguồn | Response/behavior đã có trong nguồn |
|---|---|---|
| GET `/vaults` | page/pageSize, status | Paged vaults của actor; row DTO chưa liệt kê |
| POST `/vaults` | `{ name, description }` | 201, vault Draft; DTO chi tiết chưa liệt kê |
| GET `/vaults/{vaultId}` | GUID vaultId | Detail + readiness summary; DTO chưa liệt kê |
| PUT `/vaults/{vaultId}` | `{ name, description, version }` | Cập nhật; DTO/status success cụ thể cần chốt |
| DELETE `/vaults/{vaultId}` | GUID; body chưa mô tả | **Soft delete**, chỉ Draft/Active và không có case mở; không xóa vĩnh viễn |
| GET `/vaults/{vaultId}/readiness` | GUID | Checklist asset Active, đủ 100% từng asset, beneficiary Active, executor; field names chưa liệt kê |
| POST `/vaults/{vaultId}/activate` | Body chưa mô tả | Draft → Active; chưa có executor thì **BE random**, 422 nếu không có ứng viên đủ điều kiện |
| GET `/vaults/{vaultId}/assets` | GUID; query whitelist riêng chưa chốt | List không secret; row/filter DTO chưa liệt kê |
| POST `/vaults/{vaultId}/assets` | `{ name, category, description, secret: { ...fields } }` | Secret mã hóa server trước khi lưu; category enum/secret fields chưa chốt |
| GET `/vaults/{vaultId}/assets/{assetId}` | Hai GUID thuộc cùng kho | Metadata, `hasSecret`, allocations summary; không secret |
| PUT `/vaults/{vaultId}/assets/{assetId}` | metadata/secret + `version`; DTO cụ thể chưa đủ | Update khi được phép; không coi field bị bỏ là xóa secret |
| DELETE `/vaults/{vaultId}/assets/{assetId}` | GUID; body chưa mô tả | Soft delete, revoke allocations liên quan |
| GET `/vaults/{vaultId}/assets/{assetId}/secret` | Owner(own) **+ step-up** | Secret giải mã, audit `Asset.SecretViewed`; schema theo category chưa chốt |

**Authorization/state:** list vault yêu cầu Owner; mọi resource con Owner(own), BE scope cả vault và asset. Vault `UnderHandover`/`Released`/`Closed` chặn sửa (409). Activated vault cần ít nhất một asset Active; mỗi asset Active đủ **100.00%**, beneficiary Active. UI không tự chuyển trạng thái hoặc tự chọn executor để vượt checklist. Asset list toàn Owner chưa có endpoint aggregate: chọn kho trước; không giả có API `/owner/assets`.

**Gaps:** category/secret schema, tối đa độ dài, paging/search/category whitelist của assets, cụ thể readiness response, version trên DELETE/activate và success payload chưa có. API §5 ghi sinh DEK khi tạo vault nhưng Backlog F22 nói **DEK theo tài sản, không theo kho**: chốt Backend trước khi hiển thị key boundary. Không dựng FE crypto hoặc tuyên bố E2EE. Owner secret step-up bị chặn bởi gap A-OW-04/G-STEPUP dưới đây.

## 4. A-OW-02 — Quản lý người thụ hưởng trong Owner

**Mapping:** OW-02; Backlog `A27:K27`, `A31:K33`, G2; api-design §§4,7.1. View `beneficiaries`, assignment steps trong `wizard`/`detail`. **Không** có Beneficiary Portal trong scope.

| Method/path (prefix `/api/v1`) | Request | Response/rule SOURCED_BLUEPRINT |
|---|---|---|
| GET `/vaults/{vaultId}/beneficiaries` | GUID | Những user có allocation Active trong kho; suy ra từ assignments, không có bảng contact riêng |
| GET `/vaults/{vaultId}/allocations` | GUID | Ma trận asset × beneficiary + tổng %, schema chi tiết chưa có |
| POST `/vaults/{vaultId}/assets/{assetId}/allocations` | `{ email, percentage }` | Email user đã đăng ký và Active; BE gán role Beneficiary cùng transaction, giữ role cũ |
| POST `/vaults/{vaultId}/beneficiary-allocations` | `{ email, percentage }` | Bulk tạo allocation cho mọi asset Active trong kho (kho = nhóm); partial-result/atomicity DTO chưa chốt |
| PUT `/vaults/{vaultId}/allocations/{allocationId}` | `{ percentage, version }` | Sửa tỷ lệ khi workflow cho phép |
| DELETE `/vaults/{vaultId}/allocations/{allocationId}` | GUID | Chuyển Revoked, không xóa user |
| DELETE `/vaults/{vaultId}/beneficiaries/{beneficiaryId}` | beneficiaryId là **UserId** | Revoke mọi allocation của user trong kho |

Owner(own) ở mọi endpoint. Không tự thụ hưởng; email không Active/chưa đăng ký bị từ chối. Tổng Active mỗi asset ≤100%, tối đa hai chữ số thập phân; activation mới yêu cầu đúng100%. Test tổng bằng integer hundredths ở FE, không cộng float để quyết định hợp lệ; BE vẫn quyết định transaction/concurrency. Một allocation có thể <100%, không tự ép mỗi người100%. Race vượt tổng phải có một request409 theo F27; vi phạm tổng đơn lẻ422 theo §1.

**Không có endpoint thêm/mời beneficiary riêng hoặc sửa profile của người khác** (chốt 02/12/2026 trong §7). “Thêm/cập nhật thông tin” của user scope được ánh xạ thành chọn email và sửa phân bổ; không tạo contact CRUD không có nguồn. Minimum percentage, query/paging, email normalization, field lengths, update during case, bulk atomicity cần DTO/rule chốt. Không có phân bổ thì list rỗng; allocation **không phải** grant mở khóa.

## 5. A-OW-03 — Chỉ định người thi hành trong Owner

**Mapping:** OW-03; Backlog `A29:K30`, `A38:K38`; OWN-6/EXE-2; api-design §§4–5; workflow §4. Views `executor`, hướng dẫn ở `vault-detail`/`detail`.

| Method/path (prefix `/api/v1`) | Request | Response/rule SOURCED_BLUEPRINT |
|---|---|---|
| GET `/owner/executors/eligible` | `vaultId`, `search`, `page`; pageSize theo quy ước chung nhưng cần chốt response | Candidates `{ userId, fullName, organization }`; **không email/phone** |
| GET `/vaults/{vaultId}/executor` | GUID | Assignment hiện tại + lịch sử; DTO chưa liệt kê |
| PUT `/vaults/{vaultId}/executor` | `{ executorUserId }` | Nominate, OwnerNominated; assignment cũ hiệu lực → Revoked; mới Pending theo API (workflow gọi PendingAcceptance, cần thống nhất enum) |
| DELETE `/vaults/{vaultId}/executor` | GUID | Revoke; nếu kho Active thì **BE random thay thế ngay** |
| PUT `/vaults/{vaultId}/handover-instructions` | Body field name/version chưa mô tả | Hướng dẫn kho được mã hóa |
| PUT `/vaults/{vaultId}/assets/{assetId}/handover-instructions` | Body field name/version chưa mô tả | Hướng dẫn từng asset được mã hóa |

Eligibility do BE kiểm lại: role Executor, Active/email confirmed/không lockout, profile Admin verified và đang nhận việc, không Owner/Beneficiary của kho, capacity còn, không từng Declined/Revoked/Replaced tại kho đó. Không chọn tùy ý từ danh bạ; UI không random. 422 `NO_ELIGIBLE_EXECUTOR` có hướng dẫn liên hệ hỗ trợ, không tự tạo user/role. Khi activate thất bại giữ Draft; thất bại random replacement cần tải lại trạng thái BE, không báo thành công trước response.

Pending/Active/Declined/Revoked/Replaced/Completed là các ý nghĩa có trong workflow; wire enum phải chốt để không lẫn PendingAcceptance/Pending. Quyền Owner sửa bị khóa khi UnderHandover/Released/Closed theo §5. Hướng dẫn là Should ở hàng30, nằm trong Owner scope nhưng chờ approval ưu tiên; Executor chỉ đọc khi case mở. **Không có DTO endpoint chỉnh tùy ý permission scopes/expiry**; thiết kế chỉ hiển thị quyền hệ thống và thao tác nominate/revoke đã sourced. Không biến role Executor thành quyền secret.

**Gap:** candidate endpoint ghi array nhưng quy ước chung paged; cần xác nhận wrapper/pageSize. Missing handover instructions request/read projection, enum và version policy. Không tự thêm email ứng viên vào mock DTO để làm UI đẹp.

## 6. A-OW-04 — Hồ sơ bàn giao của Owner

**Mapping:** OW-04; Backlog `A46:K48`; đặc biệt HANDOVER-03 Must tại `F48:H48`; api-design §§4,9a; workflow Q4,§§3,9. Views `handovers`, `handover-detail`.

| Method/path (prefix `/api/v1`) | Request | Response/rule SOURCED_BLUEPRINT |
|---|---|---|
| GET `/owner/handover-cases` | Query whitelist/paging details chưa liệt kê | Case trên kho của actor; trạng thái, thời gian, **không tài liệu bằng chứng** |
| GET `/handover-cases/{caseId}/timeline` | GUID; Owner(own) | Status history; không lộ tài liệu hoặc danh tính verifier với Owner nếu policy hạn chế |
| POST `/owner/handover-cases/{caseId}/halt` | Owner(own) + step-up; body chưa mô tả | Trước Approved → Cancelled; reset ProofOfLife, audit/notify; Executor giữ Active theo G48 |

Wire states theo Q4: `Pending_Executor`, `Draft`, `Pending_Legal`, `Additional_Info`, `Approved`, `In_Progress`, `Completed`, `Rejected`, `Cancelled`; `Declined` tồn tại cho sự kiện từ chối nhưng không tự cho phép Owner halt mọi enum. Cụ thể halt các trạng thái trước Approved trong workflow: Pending_Executor/Draft/Pending_Legal/Additional_Info. Approved/In_Progress/Completed/Rejected/Cancelled không hiện nút halt khả dụng; server kiểm lại nếu race sang Approved. Owner **không** approve/reject, upload death certificate, chọn verifier hoặc đọc conversation Executor–Verifier.

**G-CASE-DETAIL:** chưa có GET Owner case detail độc lập. Không gọi `/executor/cases/{id}` hay `/legal/cases/{id}` từ Owner. Prototype detail dùng summary list + timeline bằng MOCK_ONLY projection; asset/grant summary chưa có trong Owner response phải xác nhận trước real detail.

**G-STEPUP:** blueprint yêu cầu Owner step-up cho halt và secret, nhưng **chưa chỉ ra endpoint request/verify Owner**, channel/TTL/challenge binding/response marker. `/beneficiary/step-up/*` thuộc role khác, không được tái sử dụng. Login2FA không tự coi là Owner step-up. UI có thể thể hiện modal bị chặn/chờ contract; real secret reveal và halt chờ API này. DTO/field đọc `validUntil` chỉ có Beneficiary chưa là Owner contract.

## 7. A-OW-05 — Service Plans: audit-only

**Mapping:** OW-05; route hiện có `/owner/plans`, view `plans`. **BLOCKED_CONFIRMATION**: không có yêu cầu Owner plans/payment/subscription hoặc endpoint tương ứng trong workbook Owner rows và API blueprint đã đọc. Admin plans route FE cũ không phải business contract.

Không định nghĩa price/checkout/subscription DTO, endpoint hoặc fixtures giao dịch. View chỉ thông báo chưa thuộc phạm vi đã xác nhận, không CTA mua/nâng cấp hoạt động. Không dùng API Admin để mở gói. Chỉ lên test nghiệp vụ sau quyết định team; audit/read-only placeholder explanation có thể review trong prototype, không tính đã triển khai plans.

## 8. A-OW-06 — Proof of Life

**Mapping:** OW-06; OWN-3 `A28:K28`; api-design §4; workflow §§5,9,11. View `life` tại `/owner/proof-of-life`.

| Method/path (prefix `/api/v1`) | Request | Response/rule SOURCED_BLUEPRINT |
|---|---|---|
| GET `/owner/proof-of-life` | Owner | `{ intervalDays, graceDays, lastConfirmedAt, nextDueAt, status }` |
| PUT `/owner/proof-of-life/settings` | `{ intervalDays, graceDays }` | Giới hạn hệ thống; sửa lịch do BE tính lại |
| POST `/owner/proof-of-life/confirm` | **Không body** | Cập nhật NextDueAt; response cụ thể cần chốt/refetch GET |

Mặc định đã sourced **90 ngày + 30 ngày ân hạn**, không phải30+7. Status có ý nghĩa Active/Warning/Triggered theo workflow: quá nextDueAt cảnh báo; qua grace chỉ khởi động case, không chứng minh tử vong và không tự cấp secret/grant. Frontend countdown chỉ hiển thị, không gọi transition/release theo Date.now(). Tất cả timing/state chính thức từ BE.

**Gaps:** workbook H28 nêu GET `/owner/proof-of-life/settings`, nhưng API §4 chỉ liệt kê GET `/owner/proof-of-life`; chưa coi GET settings riêng tồn tại. Bounds interval/grace, timezone/serverNow, deadline response field, history endpoint, concurrency, confirm khi case đã Approved cần xác nhận. UI có thể tính deadline trình bày từ nextDueAt+grace nếu gắn rõ là ước tính; không thay state BE. Lịch sử check không phải timeline case; không phát minh endpoint history.

## 9. A-OW-07 — Activity và access log

**Mapping:** OW-07; OWN-5 `A26:K26`, AUDIT-01 `A59:K59`; api-design §§3,4,13. View `activity` tại `/owner/activity-log`.

| Method/path (prefix `/api/v1`) | Request | Response/rule SOURCED_BLUEPRINT |
|---|---|---|
| GET `/me/activity` | Auth, page/pageSize | Hành động chính actor đang đăng nhập, paged AuditLog |
| GET `/owner/vaults/{vaultId}/access-log` | Owner(own), page/pageSize, lọc thời gian | Ai đã xem/tải gì trong kho: Executor/LegalVerifier/Beneficiary/Admin |

Hai nguồn là **hai góc nhìn**, không trộn log người khác vào `/me/activity`. Không secret/token/OTP/file body; không mutation audit. Blueprint chỉ chốt whitelist chi tiết `action/entityType/from/to` cho **Admin** log, chưa chắc áp dụng Owner; tên date-filter keys/action/status/search DTO cho hai endpoint Owner cần xác nhận. Không gửi query Admin chỉ vì UI có filter.

Workbook đánh **Should**, nhưng OWN-5 là yêu cầu gốc và scope user mới yêu cầu xác định mức ưu tiên: giữ **Owner scoped / Should, cần duyệt phase**, không ghi “không có nguồn API” nữa. Không thêm admin audit console hoặc API delete log.

## 10. A-OW-08 — Security Settings của tài khoản Owner

**Mapping:** OW-08; Auth Should hàng15 (`A15:K15`), các contract User/Profile trong api-design §3; view `security` tại `/owner/security`. Các endpoint **SOURCED_BLUEPRINT**, shared account behavior cần coordination trước tích hợp.

| Method/path (prefix `/api/v1`) | Request đã sourced | Response/rule đã sourced |
|---|---|---|
| GET `/me` | Auth | Profile + roles; response field set chưa đủ |
| PUT `/me/password` | `{ currentPassword, newPassword }` | Revoke các phiên khác; đổi SecurityStamp |
| POST `/me/password` | Đặt lần đầu cho Google-only, yêu cầu OTP email; body chưa đầy đủ | Không phải đổi password thường; bị chặn nếu thiếu contract OTP |
| GET `/me/2fa` | Auth | Trạng thái thực tế, DTO chưa liệt kê |
| POST `/me/2fa/totp/setup` | Body chưa mô tả | `{ otpauthUri, manualKey }`, secret tạm |
| POST `/me/2fa/totp/enable` | `{ code }` | `{ recoveryCodes[] }` hiện một lần |
| POST `/me/2fa/email/enable` | `{ code }` | Challenge-request/response success chưa mô tả |
| POST `/me/2fa/disable` | `{ password, code }` | Đổi SecurityStamp |
| GET `/me/sessions` | Auth | Các refresh session còn hiệu lực: thiết bị/IP/thời gian; không token |
| DELETE `/me/sessions/{sessionId}` | Auth(own), GUID | Revoke một phiên |

Không hiện secret TOTP sau bật, không persist/log recovery codes; clear trên đóng/unmount/session change. API review cần xác định challenge flow email2FA/Google-only, response status, current-session revoke behavior, và DTO session fields. Không thay login2FA/token storage, không gọi setup chỉ để render trang. Nếu shared contract chưa phối hợp, screen hiển thị state từ mock có nhãn, control thật blocked; không báo bật2FA thành công chỉ vì switch UI thay đổi.

## 11. A-OW-09 — Notifications của Owner

**Mapping:** OW-09; NOTIF-01 `A58:K58` Should nhưng **Owner scope bắt buộc theo chỉ đạo mới**; api-design §11. View `notifications` tại `/owner/notifications`.

| Method/path (prefix `/api/v1`) | Request | Response/rule SOURCED_BLUEPRINT |
|---|---|---|
| GET `/notifications` | `isRead`, page/pageSize | Chỉ thông báo actor; row DTO chưa liệt kê |
| GET `/notifications/unread-count` | Auth | `{ count }` |
| POST `/notifications/{notificationId}/read` | Auth(own), body chưa mô tả | 204 |
| POST `/notifications/read-all` | Auth, body chưa mô tả | 204 |

Không có endpoint detail riêng: dùng row đã trả nếu đủ; full detail field thiếu thì gap, không invent GET id. Nội dung không chứa secret, tên tài sản bí mật hoặc link token dài hạn. Không giả realtime/WebSocket; refresh REST có trạng thái loading/error. Mark read thành công rồi refresh list/count; gọi lại không được trừ count lần nữa. Deep link chỉ vào Owner resource, re-check404/403 và quyền backend.

## 12. A-OW-10 — Legal Documents gắn asset

**Mapping:** OW-10; OWN-4 `A25:K25`; api-design §6, project requirements G1 + §5 DocumentType. View `documents` là workspace tổng hợp **PROPOSED**, dữ liệu thật phải chọn vault/asset; tab tài liệu trong `detail` là mapping nguồn rõ nhất. Không có global document endpoint Owner.

| Method/path (prefix `/api/v1`) | Request | Response/rule SOURCED_BLUEPRINT |
|---|---|---|
| POST `/vaults/{vaultId}/assets/{assetId}/documents` | multipart `file` | Metadata, upload server; DocumentType input field chưa nêu trong API table |
| GET `/vaults/{vaultId}/assets/{assetId}/documents` | GUID | Metadata list, **không storageKey** |
| GET `/vaults/{vaultId}/assets/{assetId}/documents/{documentId}/content` | Owner(own), GUID | Attachment stream, server decrypt + verify SHA-256 |
| DELETE `/vaults/{vaultId}/assets/{assetId}/documents/{documentId}` | Owner(own), body chưa mô tả | Document status Removed, không xóa user/tài sản |

Allowlist **PDF/PNG/JPEG/TXT**, ≤10MB, magic bytes khớp; FE size/type check hỗ trợ UX, server bắt buộc xác minh. `.exe` đổi tên `.pdf` phải bị từ chối. Số byte chính xác của10MB, DocumentType multipart name, metadata DTO, scan status, preview/range-download, upload retry/idempotency chưa có: giữ gap, không coi MIME/extension FE đủ an toàn.

DocumentType `Will` / `OwnershipProof` / `Other`. **Mã hóa server AES-256-GCM envelope + HTTPS (G1), server giữ khóa; không phải E2EE**. Không tạo “khóa giải mã của Owner” hoặc FE crypto trong scope này. Owner upload asset document **không phải** nộp giấy chứng tử cho case. Vault đang bàn giao chặn mutation; download rights theo response backend, không chỉ hide nút. Tạo/revoke Object URL khi preview/download ở FE; không persist binary/URL có quyền trong localStorage.

## 13. A-OW-11 — Owner Overview: đề xuất

**Mapping:** OW-11; view `overview`, route mới PROPOSED, không tự đổi home Owner hiện tại. api-design §4 có **SOURCED_BLUEPRINT** GET `/api/v1/owner/dashboard` (Owner) với số vault/asset, allocation, executor, proof-of-life nhưng không DTO field set. Việc API có trong blueprint **không** biến dashboard thành mandatory: user vẫn đánh PROPOSED.

Quick action lấy quyền thật; counts rỗng là0 chỉ khi response xác nhận0, không biến lỗi thành0. Recent activity/important notifications phải lấy A-OW-07/09 nếu được duyệt, không giả chart/score. MOCK_ONLY projection có thể minh họa counts/life summary với nhãn, không production schema. Dashboard real integration blocked DTO/approval; không tính view prototype thành UI_COMPLETE sản phẩm.

## 14. Mapping Requirement → View → API → Test

| Requirement | View Owner | API group | Test group | Tình trạng scope |
|---|---|---|---|---|
| OW-01 + VAULT-01/02 | vaults, vault-detail, assets, detail, wizard | A-OW-01 | T-OW-01 | Must, kho là dependency bắt buộc |
| OW-02 | beneficiaries, detail, wizard | A-OW-02 | T-OW-02 | Must; gỡ beneficiary Should riêng |
| OW-03 | executor, vault-detail, detail | A-OW-03 | T-OW-03 | Revoke/update Must; nominate/instructions Should có nguồn |
| OW-04 | handovers, handover-detail | A-OW-04 | T-OW-04 | Halt Must; step-up/detail có contract gaps |
| OW-05 | plans | A-OW-05 | T-OW-05 | Audit-only, BLOCKED_CONFIRMATION |
| OW-06 | life | A-OW-06 | T-OW-06 | Must, mặc định90+30 |
| OW-07 | activity | A-OW-07 | T-OW-07 | Should sourced, phase chờ duyệt |
| OW-08 | security | A-OW-08 | T-OW-08 | Scope Owner, shared integration gate |
| OW-09 | notifications | A-OW-09 | T-OW-09 | Mandatory Owner theo scope mới; workbook Should |
| OW-10 | documents, detail | A-OW-10 | T-OW-10 | Must; server encryption G1 |
| OW-11 | overview | A-OW-11 | T-OW-11 | PROPOSED, chưa phê duyệt product |

## 15. Gate cần chốt và mock boundary

1. **I-AUTH:** versioned base path/auth DTO mismatch và integration ownership với FE02.
2. **G-STEPUP / G-CASE-DETAIL:** Owner step-up endpoints, full case detail projection và quy định halt/secret khi session thay đổi.
3. **G-DTO:** OpenAPI/các response DTO chính thức, enum, field validation, query whitelist, mutation success/version/idempotency, candidate paging.
4. **G-CRYPTO:** per-asset DEK theo F22 so với wording sinh DEK theo vault §5; server G1 không E2EE.
5. **G-SOURCE:** workflow Q3 đầu file + API §7/Backlog row31–33 yêu cầu tài khoản Active, nhưng workflow actors/§8/§11 còn lời mời và linked-user cũ; không implement invitation theo đoạn stale. Pending/PendingAcceptance và HANDOVER_INVALID_STATE/INVALID_STATE cần hợp nhất.
6. **G-SCOPE:** Should activity/instructions/nominate được duyệt phase nào; plans/overview chưa trở thành mandatory. Không tự bỏ Must vault/readiness/activate.

MSW có thể phát triển UI trong lúc BE chưa hoàn thiện: handler riêng Owner, IDs liên kết kho→asset→allocation→executor→life check→case, không thêm business fixtures vào auth localStorage DB. Mọi projection thiếu DTO gắn **MOCK_ONLY** trong fixture/service docs; test mock không chứng minh DB encryption, random eligibility transaction, file magic-byte enforcement hoặc BE IDOR thật. Mỗi module báo riêng **UI_COMPLETE / MOCK_VERIFIED / REAL_API_VERIFIED**, không dùng một chữ PASS cho toàn tích hợp.
