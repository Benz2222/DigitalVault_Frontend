> **CURRENT CHECKPOINT · 03/12/2026:** Owner design/implementation được duyệt tại attachment04942e70. Đang làm trên `feature/owner-portal`, base `dfa7af6`, không commit/push/merge/PR. Source đã được triển khai; xem [OWNER_PROGRESS](OWNER_PROGRESS.md) và [OWNER_VERIFICATION_REPORT](OWNER_VERIFICATION_REPORT.md) cho trạng thái thực tế. Shared Notifications chưa tích hợp; Backend thật chưa xác minh. Các bước/gate dưới đây là đặc tả, không tự chứng minh đã hoàn thành.

# Owner User Flows

**APPROVED INVENTORY — IMPLEMENTATION IN PROGRESS.** Phạm vi hiện hành chỉ Vault Owner. Tham chiếu screen IDs/API IDs/tests trong `OWNER_SCREEN_INVENTORY.md`. Rules đã có trong workbook/Backend docs là **SOURCED_BLUEPRINT**, không phải LIVE_API_VERIFIED. UI/MSW có thể xây theo approved mock draft trước khi Backend hoàn thiện. Tài liệu không chứa task xây workspace role khác.

Nguồn: [workbook extract](evidence/owner-backlog-extract.json) sheet Backlog cells C/F/H22–23 (vault/readiness), F27/F31 (allocation email/percentage), F29/F38–39 (executor), F28/F56–57 (life check), F25 (documents), F48 (halt OTP); [API design §4–§7.1](evidence/backend-api-design.snapshot.md), [requirements §4 G1/G2](evidence/backend-project-requirements.snapshot.md), [workflow §4/§9/§11](evidence/backend-handover-workflow.snapshot.md). Workbook status không chứng minh trạng thái runtime.

## Sitemap Owner

```text
Landing + Authentication hiện có (giữ nguyên)
└─ Owner home /owner/assets (không đổi)
   ├─ OW-01 Digital Vault
   │  ├─ O01-VL /owner/assets/vaults [PROPOSED child route]
   │  ├─ O01-VD /owner/assets/vaults/:vaultId [PROPOSED child route]
   │  ├─ O01L /owner/assets
   │  ├─ O01W /owner/assets/vaults/:vaultId/assets/new [PROPOSED child route]
   │  ├─ O01D /owner/assets/vaults/:vaultId/assets/:assetId [PROPOSED child route]
   │  └─ OW-10 O10 /owner/assets?tab=documents&vaultId=...&assetId=... [PROPOSED tab, đề xuất]
   ├─ OW-02 O02 /owner/beneficiaries + detail/editor dialog
   ├─ OW-03 O03 /owner/executor
   ├─ OW-04 O04L /owner/handovers
   │  └─ O04D /owner/handovers/:caseId [PROPOSED child route]
   ├─ OW-05 O05 /owner/plans [audit only, implementation chưa duyệt]
   ├─ OW-06 O06 /owner/proof-of-life
   ├─ OW-07 O07 /owner/activity-log [optional pending priority]
   ├─ OW-08 O08 /owner/security [summary; mutations gated]
   ├─ OW-09 O09 /owner/notifications + detail dialog
   └─ OW-11 O11 /owner/overview [PROPOSED, không phải home]
```

Documents recommended nằm trong Digital Vault, không thêm top-level nav. `/owner/documents` là alternative chưa duyệt. Prototype có đủ 16 views để review scope; nhìn thấy O05/O07/O11 không có nghĩa được phép implement. Bốn portal khác giữ nguyên navigation/theme/home; theme Owner `.av-owner`, dialog `.av-owner-modal`.

## F-OW-01V — Chuẩn bị kho, readiness và kích hoạt

```text
Owner home O01L → chọn vault hoặc “Quản lý kho” O01-VL
  → tạo name/description → response Draft → O01-VD
  → thêm Active asset đúng vault → phân bổ email account Active, đủ100% mỗi asset
  → A-OW-01 readiness checklist
  → confirm activate → server eligibility/random executor nếu cần
  ├─ thành công → response Active + current assignment
  └─ thiếu checklist/no eligible executor422 → vẫn Draft, không UI tự random
```

VAULT-01/02 Must (`Backlog!E22/E23`): CRUD vault/readiness/activate phải có trước flow tài sản hoàn chỉnh. Soft delete vault chỉ Draft/Active và không case mở (`F22`); confirm nêu tác động; UnderHandover/Released/Closed mutation409. Vault context không được suy từ assetId tùy ý. T-OW-01-v1…v6. Owner home vẫn `/owner/assets`, chọn vault/query là UI proposal.

## F-OW-01A — Tìm và đọc tài sản

```text
Owner đăng nhập → O01L chọn vault → A-OW-01 asset list trong vault
  → search/filter → reset page → request mới
  → cancel/ignore response query cũ
  → chọn asset → O01D → A-OW-01 kiểm tra ownership và safe detail
  → đọc masked metadata/assignment/docs → back giữ query list
```

Empty vault có “Thêm tài sản”; chưa có vault dẫn O01-VL; empty filter có clear. API §6/F24 scope vault+asset+actor, foreign asset404 không lộ nội dung. Không tải plaintext secret từ list; reveal riêng cần step-up (`F21`), clear memory khi close/logout và backend audit; OTP adapter DTO cần xác nhận. T-OW-01-a…g.

## F-OW-01B — Tạo và cập nhật hồ sơ

```text
O01L “Thêm tài sản” → O01W
  1. loại theo approved schema draft A-OW-01
  2. fields + validation
  3. rà soát thông tin bảo vệ/phân bổ cần hoàn thiện, chưa gọi allocation
  4. review masked + confirm
  → A-OW-01 create → response assetId/version → O01D + success
  → sau đó phase3 O02 phân bổ bằng email cho assetId thật
```

Draft chỉ memory; back giữ input, dirty cancel confirm; pending không duplicate; network/validation409 giữ draft. Routes asset/wizard mang explicit vaultId, sửa secret theo version/step-up policy. **Create trước allocation**: asset ID do response trả, không allocation vào ID giả; nếu phase3 phân bổ lỗi thì asset đã tạo vẫn còn và chỉ báo “Cần hoàn thiện phân bổ”, không create lại. Phase2 không phụ thuộc editor phase3. F27/F31: Active email/not-self, Active total≤100% hai decimal; activation riêng mới đòi100%. UnderHandover/Released/Closed chặn mutation409. Schema fields exact/DTO vẫn cần live đối chiếu. T-OW-01-h…l, -f/g.

## F-OW-02 — Phân bổ bằng email, sửa tỷ lệ và thu hồi trong Owner

```text
O02 chọn vault → A-OW-02 matrix + beneficiaries suy từ Active allocations
  → “Phân bổ bằng email” → email đã đăng ký Active, khác Owner
  → chọn asset hoặc “Cả kho” (= mọi Active asset hiện tại)
  → percentage hai decimal → review totals≤100% mỗi asset → confirm → server response
  → sửa percentage/version hoặc revoke allocation theo API
```

**Conflict phải user/team chốt:** prompt mới yêu cầu add/edit người nhận độc lập, nhưng `Backlog!C31/F31/H31`, API §7.1 chốt không thêm/invite riêng hoặc profile-edit. Khuyến nghị flow allocation email; không tạo account hay sửa PII của người khác. Gỡ beneficiary khỏi vault revoke mọi allocations (`F32`, Should), confirm liệt kê tác động; concurrency vượt100 trả409 (`F27`), giữ input/refresh totals không tự ghi đè. Whole-vault allocation là batch G2, không bảng group mới. Không người nhận login/KYC/keys workspace. T-OW-02-a…f.

## F-OW-03 — Người thi hành và phạm vi quyền

```text
O03 chọn vault → A-OW-03 current/history + eligible candidates
  → nominate eligible person → review → confirm → assignment Pending
  → active revoke → confirm có cảnh báo server chọn người thay thế
  → response lịch sử + assignment mới từ server, không UI random
```

`F29/F38/F39`, workflow §4: nominate kiểm lại eligibility, Active revoke server random fallback; activate không có eligible trả422 vault Draft. Quyền tùy biến chưa có endpoint: chỉ hiển thị policy summary, không checkboxes giả mutation. Instructions theo kho/asset `F30` là Should, server encrypted, Executor chỉ đọc khi case mở; chỉ triển khai sau priority approval. Không Executor workspace hoặc secret access bằng role. T-OW-03-a…e.

## F-OW-04 — Xem hồ sơ bàn giao của Owner

```text
O04L → A-OW-04 list Owner-owned hồ sơ
  → chọn hồ sơ → O04D → detail + ordered events + safe asset references
  → xem timeline/current step/nextAction
  → mở asset reference nếu còn quyền → O01D recheck
```

Source `Backlog!A48/F48/H48`, API §4/workflow §9 có **halt trước Approved, step-up OTP**:

```text
O04-D state/action eligible → “Dừng hồ sơ — Tôi vẫn còn hoạt động”
  → confirm tác động → request/verify OTP qua adapter contract cần chốt runtime
  → POST halt → response Cancelled + ProofOfLife reset
  ├─ invalid/expired OTP → ở nguyên bước, không halt
  └─ case đã Approved trong lúc nhập OTP →409/denied, không Cancelled giả
```

Không approve/release/legal intervention; sau Approved chỉ Admin xử lý ngoài scope. Unknown action không tự render thực thi. Bước chưa xảy ra không bịa timestamp/actor; 403/404 clear content; client clock không advance timeline. T-OW-04-a…i. UI halt demo là mock, không OTP/email thật.

## F-OW-05 — Audit gói dịch vụ, không checkout

```text
O05 prototype audit view
  → checklist: scope chính thức? contract? quyền? plan limits? pricing/payment/subscription được xác nhận?
  → ghi decision sau review của team
  → nếu chưa xác nhận: BLOCKED IMPLEMENTATION, quay kho
```

Không request payment, nút mua, plan price, trial hoặc subscription state tự đặt. Route có sẵn không chứng minh chức năng thuộc mandatory scope. Nếu team xác nhận sau này thì mở design/contract scope riêng trước implementation. T-OW-05-a/b.

## F-OW-06 — Life Check Workspace

```text
O06 → A-OW-06 server state/serverNow/timestamps/config/actions
  ├─ cần cấu hình → interval/grace theo range được duyệt → review → save
  ├─ action confirm available → “Tôi vẫn đang hoạt động” → confirm → API
  │  └─ response lastConfirmedAt/nextCheckAt/state → success UI
  └─ quá hạn/đang xem xét → warning + timeline server; không tự release
```

Nguồn F28/F56/F57: default90 ngày+30 grace; confirm cập nhật NextDueAt theo interval; server Warning/Triggered rồi mở case, không Approve/release. Countdown chỉ hiển thị, cần deadline tuyệt đối/múi giờ. Clock skew không đổi state; overdue không đồng nghĩa qua đời; hết grace không unlock. Network/409 không confirmed giả; duplicate guard; history nếu scope duyệt. T-OW-06-a…e.

## F-OW-07 — Activity Log (optional, chờ phân loại)

```text
Chỉ sau scope/priority approval:
O07 → tab “Hoạt động của tôi” A-OW-07 /me/activity (actor=self)
  hoặc tab “Truy cập kho” chọn vault → /owner/vaults/{vaultId}/access-log
  → filter/page riêng → safe actor/resource summary trong quyền Owner
  → resource link recheck ownership
```

Nguồn F26/H26 và F59/H59 Should, API §3/§4. Hai dataset không đồng nhất: own activity chỉ actor Owner, vault access log gồm actors khác đã xem/tải tài nguyên kho Owner. Không token/password/key/file/secret trong log/toast; no export task. Filter reset page, network giữ query. Chưa chốt priority thì prototype only, không triển khai trước core. T-OW-07-a…e.

## F-OW-08 — Security summary và mutation có điều kiện

```text
O08 → A-OW-08 safe actual security summary
  → đọc 2FA/account/session status nếu API hỗ trợ
  ├─ chưa có dữ liệu/contract → “Chưa xác minh”, không giả “Tắt” hoặc score
  └─ action supported + shared approval + required reauthentication
      → existing auth form/pattern → confirm → API → actual response
```

Đổi password/2FA/session không được tự làm chỉ vì UI có button. Không viết lại AuthContext/Axios/token storage. Security finding refresh/logout giữ nguyên, reproduction/test/report là công việc riêng; fix cần thống nhất với team. Unsupported mutation disabled có lý do. T-OW-08-a…d.

## F-OW-09 — Thông báo Owner

```text
O09 → A-OW-09 notification list
  → chọn item → safe detail dialog từ list projection (không GET detail giả)
  → contextual action → O01D / O04D / O06 / O08
  → destination API recheck resource permission
```

Blueprint §11/F58/H58 có list/unread-count/read/read-all, chưa live. Mark read success refresh list/unread count, lỗi không giả đã lưu. Không GET detail endpoint nếu source chỉ có list; dialog dùng safe selected projection. Không WebSocket/SSE assumption; chủ động refresh baseline. Destination link không là authorization hoặc arbitrary external navigation. Empty/error/403 tách biệt. T-OW-09-a…e.

## F-OW-10 — Upload, metadata và download tài liệu

```text
Digital Vault → O10 tab documents [PROPOSED]
  → A-OW-10 rules + list
  → chọn file → client check type/size theo approved draft/contract
  → upload pending/progress → response metadata + upload/scan/access status
  → metadata dialog
  → nếu được phép xem/tải: authenticated content endpoint → stream download
```

Nguồn F25/API §6/G1: file PDF/PNG/JPEG/TXT≤10MB gắn vaultId+assetId; DocumentType Will/OwnershipProof/Other; backend magic bytes và AES-256-GCM, **server giữ khóa, không E2EE**. Exact byte limit/DTO runtime chưa chứng minh. Upload success không legal approval; invalid file không upload, renamed executable BE phải reject. Blueprint download qua authenticated content endpoint (không trả storageKey); short-lived grant chỉ alternative PROPOSED, chưa có source xác nhận. Không public fallback/localStorage bytes/base64/secrets; prototype fixture giả. T-OW-10-a…e.

## F-OW-11 — Overview đề xuất

```text
Chỉ sau proposal approval:
O11 → A-OW-11 aggregate hoặc approved summary sources
  → xem việc cần làm + asset/beneficiary/executor/life counts/status
  → quick action tới Owner route hợp lệ
```

Không thay `/owner/assets` home; không chart/score/asset valuation giả. Missing source là “Chưa có dữ liệu”, không 0 giả. Partial panel error không trắng trang. Activity optional chưa duyệt có thể không có trong overview; không kéo nó vào mandatory bằng phụ thuộc ngầm. T-OW-11-a…d.

## Phiên, quyền và dữ liệu xuyên suốt Owner

Tái sử dụng Authentication/Axios/ProtectedRoute hiện có. Feature requests hủy/ignore khi đổi query/logout/đổi user; clear Owner memory state trên thay phiên. 401 theo interceptor contract, 403 access denied, 404 missing resource, 409 version/state conflict, validation gắn field và summary, network error Retry có chủ đích. Không log raw API payload nhạy cảm.

Dialog `.av-owner-modal` cần focus trap/Escape/return focus và tokens Owner riêng vì React Bootstrap portal ra body; không theme body toàn cục. Mobile sidebar không giữ focusable links khi đóng. Kiểm chứng 360/390/768/1024/1440, keyboard, zoom/focus và auth/bốn portal regression sau implementation. Các TC trong inventory hiện là test plan, không báo đã PASS.

## Ranh giới phối hợp Backend/team

```text
Owner UI (phạm vi này)
  vault/readiness → assets/allocations → life check → documents → handover view + halt OTP trước Approved
       ↓ approved IDs/DTO/status/action contract, MSW MOCK_ONLY trước nếu cần
Backend/team (ngoài mutation tự quyết của FE)
  enforce ownership → lifecycle/trigger → legal decisions → authorized release
```

Không triển khai workspace người nhận/người thi hành/thẩm định/admin để làm tròn demo. Mock state picker chỉ đổi fixture hiển thị, không chứng minh workflow đa role đã thực hiện. Real Backend chưa có không chặn UI development bằng mock đã được duyệt; **business decisions chưa chốt** vẫn chặn mutation tương ứng.

## Gate và trạng thái hoàn thành

Review 16 views → duyệt detail design/route/tab/theme hook → duyệt Owner mock draft + implementation plan/task priorities → xác nhận branch không ảnh hưởng local → code tuần tự theo phase. OW-07 optional, OW-05 audit-only, OW-11 proposed không tự thành mandatory.

Sau implementation báo riêng UI_COMPLETE (giao diện/validation/states/responsive), MOCK_VERIFIED (tests và browser với draft mock được duyệt), REAL_API_VERIFIED (đã chạy against Backend và policy thật). Chưa có production implementation trong tài liệu này; không commit/push/merge/PR hoặc sửa shared auth khi chưa được cấp quyền.
