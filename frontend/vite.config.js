import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The API is called on the same origin (/api). In dev, Vite proxies it to the
// backend; in production a reverse proxy (e.g. nginx) should do the same.
const apiTarget = process.env.VITE_API_PROXY || 'http://localhost:4000'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { proxy: { '/api': apiTarget } },
  preview: { proxy: { '/api': apiTarget } },
  test: { environment: 'node' },
})
