import { resolve } from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  // Same PORT as the Express API (.env), so dev works when 3000 is taken.
  const api = `http://localhost:${loadEnv(mode, process.cwd(), '').PORT || 3000}`
  return {
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      // Public site and admin CMS are separate bundles, so visitors never
      // download admin code.
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        admin: resolve(import.meta.dirname, 'admin.html'),
      },
    },
  },
  server: {
    // npm run dev starts the Express API (PORT, default 3000) and Vite.
    proxy: {
      '/api': api,
      '/uploads': api,
      '/sitemap.xml': api,
      '/robots.txt': api,
    },
  },
  }
})
