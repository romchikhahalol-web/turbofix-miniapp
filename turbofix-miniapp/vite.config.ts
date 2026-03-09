import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Must mirror tsconfig.json "paths" — without this the build breaks
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    proxy: {
      // In local dev, Vite proxies /api/* → Express on :4000
      // This means frontend can always call fetch('/api/...') in dev.
      // In production, set VITE_API_URL to your deployed backend URL.
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
})
