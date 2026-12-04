import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      // Two pages: the portfolio and the garden. Each only loads its own code.
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        garden: fileURLToPath(new URL('./garden/index.html', import.meta.url)),
      },
    },
  },
  server: {
    host: true,
    allowedHosts: ['noncorrosive-gilberte-quadruplication.ngrok-free.dev'],
  },
})
