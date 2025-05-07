import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, 
    port: 4001,
    // SPA routing için historyApiFallback
    strictPort: false,
    open: true,
    proxy: {
      '/api': {
        target: 'http://localhost:4005/api',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  },
  base: '/',
})
