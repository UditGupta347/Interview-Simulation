import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { fileURLToPath } from 'url'
import path from 'path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3000,
    strictPort: false,
    open: true,
    proxy: {
      // Proxying AI requests to bypass CORS in development
      '/api/groq': {
        target: 'https://api.groq.com/openai/v1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/groq/, ''),
        headers: {
          'Origin': 'https://api.groq.com'
        }
      },
      '/api/xai': {
        target: 'https://api.x.ai/v1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/xai/, ''),
        headers: {
          'Origin': 'https://api.x.ai'
        }
      }
    }
  },
  plugins: [
    react(),
    {
      name: 'url-logger',
      configureServer(server) {
        server.httpServer?.once('listening', () => {
          const address = server.httpServer?.address()
          const port = typeof address === 'object' ? address?.port : 3000
          console.log(`\n\x1b[32m  🚀 Interview Simulator is running at: \x1b[1m\x1b[36mhttp://localhost:${port}\x1b[0m\n`)
        })
      },
    },
  ],
})