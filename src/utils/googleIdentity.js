// Google Identity Services (GIS): nút "Đăng nhập bằng Google" chính thức, trả `credential` = idToken (JWT)
// để gửi POST /api/v1/auth/google. Không cần trang callback.
const GIS_SRC = 'https://accounts.google.com/gsi/client'

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

let loading = null

/** Tải script GIS một lần; resolve `window.google` khi sẵn sàng. */
export function loadGoogleIdentity() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google)
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = GIS_SRC
      script.async = true
      script.defer = true
      script.onload = () => (window.google?.accounts?.id ? resolve(window.google) : reject(new Error('GIS not available')))
      script.onerror = () => {
        loading = null // cho phép thử lại ở lần mở trang sau
        reject(new Error('GIS failed to load'))
      }
      document.head.appendChild(script)
    })
  }
  return loading
}

/**
 * Vẽ nút Google vào `element`; onCredential(idToken) khi người dùng chọn tài khoản.
 * text: 'continue_with' | 'signup_with' | 'signin_with'.
 */
// initialize() chỉ gọi MỘT lần (Google cảnh báo nếu gọi lại); nút đang hiển thị gần nhất nhận kết quả.
let initializedFor = null
let currentHandler = null

export async function renderGoogleButton(element, { text = 'continue_with', width, onCredential }) {
  const google = await loadGoogleIdentity()
  currentHandler = onCredential
  if (initializedFor !== google) {
    google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (response) => currentHandler?.(response?.credential ?? ''),
      ux_mode: 'popup',
      auto_select: false,
      cancel_on_tap_outside: true,
    })
    initializedFor = google
  }
  google.accounts.id.renderButton(element, {
    type: 'standard',
    theme: 'outline',
    size: 'large',
    shape: 'pill',
    text,
    logo_alignment: 'center',
    locale: 'vi',
    width,
  })
}
