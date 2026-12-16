import { configDefaults, defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    environment: 'jsdom',
    // e2e/ は Playwright のテスト（npm run test:e2e で実行する）
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
})
