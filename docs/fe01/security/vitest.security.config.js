import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Dedicated diagnostics: intentionally RED security assertions stay outside baseline discovery.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.js'],
    include: ['docs/fe01/security/*.regression.jsx', 'docs/fe01/security/*.inspection.jsx'],
    maxWorkers: 1,
    testTimeout: 10000,
  },
})
