# Security diagnostics — 02/12/2026

Phạm vi: shared authentication hiện tại và mock auth storage. Chỉ thêm tài liệu và diagnostics độc lập trong `docs/fe01/security`; **không sửa AuthProvider, Axios Client, token storage hoặc MSW production source**. Không thay API/token contract. Findings dưới đây phải thống nhất với chủ dự án và FE02 trước remediation.

## 1. Refresh response cũ khôi phục hoặc ghi đè session — REPRODUCED / OPEN

### Systematic Debugging: giả thuyết và ranh giới

Giả thuyết: refresh request đã gửi trước khi logout vẫn gọi `saveTokens` khi trả về, dù session đã xóa hoặc đã đổi tài khoản. `refreshPromise` chỉ chống gọi refresh đồng thời, không ràng buộc response với vòng đời session.

Bằng chứng source:

- `src/callapi/axiosClient.js:58–72`: giữ refresh token lúc bắt đầu, nhưng `.then(res => saveTokens(res.data))` ở dòng 67 lưu response vô điều kiện.
- `src/contexts/AuthContext.jsx:84–94`: logout xóa session ngay và cập nhật AuthProvider thành anonymous; không hủy hoặc đánh dấu refresh pending đã lỗi thời.
- `src/callapi/axiosClient.js:86–92`: retry sau refresh và catch gọi expireSession; chưa phân biệt response thuộc session cũ/mới.
- `src/utils/tokenStorage.js:25–44`: save/clear sessionStorage chưa có lifecycle/version guard. Không cần đổi vị trí lưu token để sửa race này.

### Test tái hiện xác định, không dùng sleep

Diagnostics dùng **AuthProvider, useAuth, Axios Client, tokenStorage thật**. MSW thay ranh giới HTTP bằng fixture giả và giữ refresh response tại một promise barrier. Login/logout đều gọi API/context hiện có; không giả trực tiếp implementation auth.

1. Login tài khoản fixture A qua AuthProvider.
2. Một request nhận 401; đợi handler refresh báo đã bắt đầu.
3. Giữ response refresh chưa trả về.
4. Ca thứ nhất: gọi logout thật; xác nhận session đã null và context anonymous. Ca thứ hai: logout rồi login tài khoản fixture B; xác nhận context/session thuộc B.
5. Thả response refresh A, đợi request kết thúc.
6. Assert hành vi an toàn mong muốn: session vẫn null sau logout, hoặc vẫn thuộc B sau re-login.

Kết quả chạy 02/12/2026 với Node 24.23.0 / Vitest 5.1.2:

| Diagnostic | Kết quả | Bằng chứng |
|---|---|---|
| control_RefreshWithoutSessionChange_RetriesSuccessfully | PASS | Refresh bình thường retry thành công; harness không chặn toàn bộ refresh |
| regression_RefreshFinishesAfterLogout_DoesNotRestoreSession | **FAIL / RED** | Sau logout session null, nhưng sau thả response session không còn null |
| regression_RefreshFinishesAfterNewLogin_PreservesNewAccount | **FAIL / RED** | Context đang là B (fixture userId 4), sessionStorage bị ghi thành A (fixture userId 2) |

Đây là assertion thất bại đúng lỗi cần tái hiện, không phải lỗi setup/timeout. Không dùng skip, `it.fails`, hoặc đổi assertion để che lỗi. JSON evidence: [security-test-results.json](security/security-test-results.json). Diagnostics cố ý nằm ngoài default test discovery để baseline hiện có tiếp tục giữ nguyên; đây không phải tuyên bố toàn bộ security tests PASS.

Chạy độc lập từ project root:

```powershell
& 'D:/DigitalVault_LocalTools/node-v24.23.0-win-x64/node.exe' node_modules/vitest/vitest.mjs run --config docs/fe01/security/vitest.security.config.js --reporter=verbose --reporter=json --outputFile=docs/fe01/security/security-test-results.json
```

Kỳ vọng **hiện tại**: exit 1, 5 diagnostics gồm 3 passed / 2 failed. Sau bản sửa được duyệt: hai regression phải trở thành PASS, control vẫn PASS. Lệnh `npm run test` dùng config hiện có, không thu thập các file `.regression.jsx`/`.inspection.jsx` này. Khi remediation được duyệt sẽ đưa regression vào suite chính theo cấu trúc repo.

### Root cause và ảnh hưởng

Root cause đã xác nhận: asynchronous refresh response không kiểm tra session ownership trước side effect ghi token. Khác với `getMe()` trong AuthProvider có cờ cancelled khi effect cleanup, refresh không có guard tương đương cho thay đổi session.

Mức ưu tiên đề xuất: **cao cho correctness/security boundary của session**, cần sửa trước tích hợp tài sản nhạy cảm. Đã chứng minh stale response phục hồi sessionStorage và thay session tài khoản mới. Sau logout, context vẫn có thể đang anonymous trong bộ nhớ; không khẳng định UI tự đăng nhập lại ngay. Nếu token cũ còn được BE chấp nhận, reload hoặc request tiếp theo có thể dùng tài khoản A; trường hợp login B còn có lệch identity giữa context B và token A.

Chưa chứng minh khai thác từ xa, backend revocation/refresh-family policy, truy cập tài sản production hoặc cross-tenant data exposure. Không đặt CVSS từ mock reproduction. BE vẫn phải cưỡng chế quyền và thu hồi đúng token family; điều đó không thay thế guard FE.

### Phương án sửa nhỏ nhất — PROPOSED, CHƯA THỰC HIỆN

Giữ Axios/AuthProvider/sessionStorage/API DTO hiện tại, không thêm dependency. Gắn ownership cho request/refresh bằng snapshot phiên hoặc generation trong memory:

1. Capture identity phiên khi request/refresh bắt đầu (ít nhất current refresh token + user identity, hoặc session generation tăng khi login/logout/expire).
2. Trước save response và trước retry, chỉ tiếp tục nếu phiên hiện hành vẫn là phiên sở hữu request. Response cũ bị loại bỏ bằng lỗi nội bộ stale-session; không ghi token và không retry.
3. Catch của request cũ chỉ được expire phiên chính nó, không xóa phiên mới. Không để global refreshPromise của A được dùng cho B; promise phải được scope theo phiên và cleanup chỉ xóa đúng promise đó.
4. Kiểm tra cả 401 tới muộn sau đổi account, không refresh bằng credential của B cho request thuộc A.

Snapshot refresh-token guard là thay đổi ít nhất cho hai repro đã xác nhận; generation/session ownership guard giúp bao phủ toàn bộ đường save/retry/expire. Chọn chi tiết sau khi FE02 đồng ý. Test bổ sung cần có khi sửa: stale refresh thất bại không xóa B; stale 401 không chạy dưới B; logout/re-login cùng account không nhận response phiên cũ; parallel 401 cùng phiên vẫn chỉ refresh một lần; refresh lỗi của phiên hiện hành vẫn expire đúng phiên.

## 2. Mock localStorage chứa dữ liệu nhạy cảm — VERIFIED / OPEN

Storage key: `aeterna.mock.db`, `version: 1`. `persist()` tại `src/mocks/db.js:64–65` serialize **toàn bộ state**, không whitelist fields.

| Nhánh | Dữ liệu lưu |
|---|---|
| users | userId, fullName, email, phone, identityNumber, plaintext password, roles, status, twoFactorEnabled; gồm seed và người đăng ký |
| challenges | challengeId, type, expiresAt; 2FA giữ userId; đăng ký giữ toàn bộ input, gồm **password và confirmPassword** ngay trước khi OTP được xác nhận |
| accessTokens / refreshTokens | Bản đồ mock token → userId |
| resetTokens | Email → mock password reset token |
| metadata | version, nextUserId |

`inspection_RegistrationAndLogin_PersistSensitiveFixtureFields` gọi requestRegister → confirmRegister → login → verifyResetOtp thật qua MSW rồi kiểm tra JSON trong localStorage. **PASS xác minh hiện trạng**, không phải PASS bảo mật. Chỉ dùng fixture giả `example.com`, không đọc hoặc đưa localStorage của browser cá nhân vào báo cáo. Test output không in token DTO.

Assets, legal documents và decryption keys **chưa có trong DB hiện tại**. Thiết kế/implementation FE01 không được thêm chúng vào storage này. Masking trên UI không mã hóa localStorage.

Remediation đề xuất (cần thống nhất vì thay đổi mock auth behavior): mock database chỉ giữ memory, reset về fixture khi reload; không persist registration input, password, token maps hoặc PII. Nếu cần giữ lựa chọn UI demo, chỉ whitelist preference vô hại riêng. Cung cấp reset demo rõ ràng và chỉ xóa key do ứng dụng sở hữu. Không thu thập dữ liệu thật trong demo.

## 3. Production mock gate thiếu điều kiện môi trường — VERIFIED / OPEN

`src/utils/env.js:1` chỉ kiểm tra `VITE_USE_MOCK === 'true'`; `src/main.jsx:10–14` start worker khi flag đó bật, không yêu cầu DEV. Vì vậy chưa thể bảo đảm mock chỉ chạy môi trường phù hợp.

Bằng chứng:

- `inspection_ProductionWithMockFlagTrue_StillEnablesMock`: stub `PROD=true`, `DEV=false`, `VITE_USE_MOCK=true`, import module thật; USE_MOCK vẫn true — **PASS characterization**, chính là giới hạn cần sửa.
- `loadEnv('production', process.cwd(), 'VITE_')` ở workspace hiện tại trả riêng flag `VITE_USE_MOCK: "true"` (do .env.local). Không in toàn bộ env.
- Artifact build baseline ngày 02/12/2026 14:24 local: `dist/assets/browser-BZbpTE5R.js` chứa cả `aeterna.mock.db` và marker fixture `mock-access-`; `dist/mockServiceWorker.js` tồn tại. Đây là bằng chứng bundle local có mock code, **không khẳng định đã deploy production**.

Đề xuất nhỏ nhất trước production (chưa sửa source):

1. Business mock/dev gate dùng `import.meta.env.DEV && flag` mặc định; demo hosted nếu cần phải là build/mode riêng được team cho phép, có nhãn DEMO và không có dữ liệu thật. Không dùng production URL/API credential cho demo mock.
2. CI production fail nếu mock flag bật; production build dùng flag false. Đừng dựa duy nhất vào .env.production vì .env.local vẫn có thể ảnh hưởng build.
3. Kiểm tra build production không có reachable mock handlers/fixtures; không publish mockServiceWorker từ public trong artifact production. Cơ chế loại file phải được đưa vào implementation plan và test build, chưa tự thay build config.
4. Kiểm tra browser cold/warm có/không service worker từ demo trước đó; gỡ đúng registration của ứng dụng trong scope kiểm soát khi cần, không unregister worker tùy tiện cùng origin.

Tiêu chí nghiệm thu remediation: build production với flag false không start worker, không trả fixtures khi gọi API, không phục hồi DB demo; cấu hình production với flag true bị CI từ chối; dev mock vẫn hoạt động; baseline auth test/smoke không regress. Các tiêu chí này **chưa triển khai và chưa PASS**.

## Approval boundary

Chỉ diagnostics và đề xuất đã hoàn tất. Bản sửa shared auth/mock gate cần chủ dự án cùng FE02 thống nhất phạm vi và lịch merge. Chưa tạo branch, commit, push hoặc PR. Không thay authentication mechanism/token storage contract. Không coi hai regression RED là lỗi mới do thiết kế FE01 gây ra; chúng tái hiện existing defects.
