import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The Route Posts API lives on another origin. In development we proxy the
// requests through the dev server so the browser only talks to one origin
// (this also keeps the app working inside sandboxed previews).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: false,
    allowedHosts: true,
    proxy: {
      '/route-api': {
        target: 'https://route-posts.routemisr.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/route-api/, ''),
      },
    },
  },
})
