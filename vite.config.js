import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Runs api/review.js during `npm run dev`, the way Vercel does in production.
const localApi = {
  name: 'local-api',
  configureServer(server) {
    Object.assign(process.env, loadEnv('development', process.cwd(), ['ANTHROPIC_', 'REVIEW_']))
    server.middlewares.use('/api/review', async (req, res) => {
      let body = ''
      for await (const chunk of req) body += chunk
      try { req.body = JSON.parse(body || '{}') } catch { req.body = {} }
      res.status = code => { res.statusCode = code; return res }
      res.json = data => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)) }
      const { default: handler } = await server.ssrLoadModule('/api/review.js')
      await handler(req, res)
    })
  },
}

export default defineConfig({
  plugins: [react(), localApi],
  server: { port: 3000 },
})
