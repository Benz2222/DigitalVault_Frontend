import { vi } from 'vitest'

// Giả lập Google Identity Services cho test: nút giả, bấm vào thì "chọn tài khoản" và trả idToken đặt trước.
let callback = null
let nextToken = 'google-ok'

export function installGoogleStub() {
  callback = null
  nextToken = 'google-ok'
  window.google = {
    accounts: {
      id: {
        initialize: vi.fn((config) => {
          callback = config.callback
        }),
        renderButton: vi.fn((element, options) => {
          element.innerHTML = ''
          const button = document.createElement('button')
          button.type = 'button'
          button.textContent = options.text === 'signup_with' ? 'Đăng ký bằng Google' : 'Tiếp tục bằng Google'
          button.addEventListener('click', () => callback?.({ credential: nextToken }))
          element.appendChild(button)
        }),
      },
    },
  }
}

/** idToken mà lần bấm nút Google tiếp theo sẽ trả về (xem mock /auth/google). */
export function setNextGoogleToken(token) {
  nextToken = token
}
