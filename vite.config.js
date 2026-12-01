import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    server: {
      port: 50808,
      proxy: {
        '/api': {
          target: env.VITE_PROXY_TARGET || 'https://localhost:7015',
          changeOrigin: true,
          secure: false,
        },
      },
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./src/test/setup.js'],
      css: false,
      // Test luồng giao diện gõ nhiều ký tự bằng userEvent, cần dài hơn mặc định 5s.
      testTimeout: 20000,
    },
  }
})
