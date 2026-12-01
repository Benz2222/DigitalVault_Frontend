# Ghi chú dự án – AeternaVault FE (xây lại từ đầu)

Tài liệu tham chiếu: `Desktop\digital-vault\FE_DOCUMENTATION.md`, `huong-dan-test-luong-di.docx`,
swagger BE `https://vault-owner-be.huydevops.id.vn/swagger/v1/swagger.json`.

## Chạy dự án
```
npm install
npm run dev      # http://localhost:50808
npm run lint
npm test
npm run build
```
Chạy bằng Visual Studio 2022: mở `DigitalVault.sln` → F5 (chạy `npm run dev`). Project kiểu JavaScript (`DigitalVault.esproj`, cần workload "Node.js development"/JavaScript trong VS Installer). Test Vitest hiện trong Test Explorer.

`.env` (xem `.env.example`): `VITE_USE_MOCK=true` → toàn bộ API do MSW giả lập. Đặt `false` để gọi BE thật qua proxy `/api` → `VITE_PROXY_TARGET`.

Tài khoản mock (mật khẩu `Owner@123456`, mọi mã OTP/2FA `123456`):
owner@example.com (có 2FA), executor@, verifier@, beneficiary@, admin@, multi@example.com (Owner + Executor), locked@example.com (bị khóa).

## Đợt 1 – Khung + đăng nhập (2026-12-01)
Đã làm:
- Vite 8 + React 19, Bootstrap 5, react-router 7, axios, lucide-react, MSW 3, Vitest 5, ESLint 10.
- Design system teal `#008779`, font Inter/JetBrains Mono, class `av-*` (`src/index.css`).
- Routing 5 cổng (`App.jsx` + `config/portals.js`), `ProtectedRoute` (chưa đăng nhập → `/` kèm `state.from`; sai vai trò → thẻ "không có quyền"), `PortalLayout` sidebar 280px (mobile: trượt ra), `PortalSwitcher` cho tài khoản nhiều vai trò. Mọi trang trong cổng hiện là **PlaceholderPage**.
- `callapi/axiosClient.js`: Bearer, header `X-Vault-Request: 1` cho POST/PUT/PATCH/DELETE, refresh token **một lần** cho nhiều 401 song song, refresh hỏng → xóa phiên + sự kiện `aeterna:session-expired`, lỗi chuẩn hóa `ApiError {status, message}` (status 0 = mất kết nối).
- `callapi/authApi.js` bám swagger tag Auth: login (200 TokenDto / 202 LoginChallengeDto), 2fa/verify, 2fa/resend, register/request + register/confirm (đăng ký 2 bước có OTP), forgot-password → forgot-password/verify-otp (resetToken) → reset-password, me, logout.
- Landing + LoginForm, TwoFactorModal, RegisterModal (2 bước), ForgotPasswordModal (3 bước). Phiên trong sessionStorage, F5 gọi `/auth/me`.
- Dịch lỗi tiếng Việt tập trung ở `utils/apiErrors.js`; validator theo giới hạn swagger ở `utils/validators.js`.

Kiểm chứng: ESLint sạch; Vitest 5 tệp / 58 test đạt; build thành công; đã xem trên trình duyệt (landing, 2FA, vào cổng Owner).

Chưa kiểm chứng / phụ thuộc BE:
- **Chưa chạy với BE thật.** Hình dạng body lỗi của BE (message / ProblemDetails) đã xử lý cả hai, cần đối chiếu khi nối.
- [Cần xác nhận] BE có trả 401 cho sai mật khẩu và 403 cho tài khoản khóa không (FE đang giả định vậy).
- Đăng nhập Google chưa làm.

## Đợt 2 – Giao diện mới đơn giản, dễ dùng (2026-12-01)
- Viết lại `src/index.css`: chữ 16px, ô nhập/nút cao 48px, 1 màu chính teal `#0d9488` + xám, bỏ nhãn chữ in hoa kiểu kỹ thuật và font mono (chỉ còn ở ô mã OTP), viền focus rõ.
- Trang chủ: tiêu đề và mô tả bằng lời thường; trên điện thoại khung đăng nhập lên đầu.
- Đăng ký: 1 cột, "Bước 1/2", dấu * cho ô bắt buộc, SĐT/CCCD gom vào "Thông tin thêm (không bắt buộc)", checklist mật khẩu tích xanh khi gõ (`PasswordRules`, `passwordChecks`).
- Quên mật khẩu: "Bước x/3", checklist mật khẩu. 2FA: ô mã lớn, hướng dẫn rõ.
- Thanh bên: tên nhóm/mục bằng tiếng Việt thường (vd "Tài sản của tôi", "Hồ sơ được giao"), có nút đóng trên điện thoại, ô chọn vai trò "Bạn đang dùng với vai trò".
- Thông báo dùng `components/common/Alert.jsx` (đỏ/xanh/vàng, có icon).
- **Sửa lỗi:** đăng xuất rồi đăng nhập lại bị đưa về trang của phiên trước (state.from còn sót). Nay `AuthContext` ghi `endReason = 'logout'`, `ProtectedRoute` không ghi nhớ trang cũ khi người dùng tự đăng xuất. Có test chặn tái diễn.

Kiểm chứng: ESLint sạch; Vitest 5 tệp / 61 test đạt; build thành công; trên trình duyệt đã kiểm tra bằng DOM (font 16px, ô nhập 48px, nhãn mới, đăng nhập/đăng xuất đúng trang). **Chưa xem được ảnh chụp giao diện mới** (khung trình duyệt không chụp được lúc kiểm tra).

## Việc tiếp theo (đề xuất)
1. Owner: danh mục tài sản/kho (tag Owner, OwnerManagement).
2. Mock thêm handler cho từng nhóm API khi làm tới (`src/mocks/handlers/`).
3. Executor → LegalVerifier → Beneficiary → Admin, theo luồng F5 trong tài liệu test.
