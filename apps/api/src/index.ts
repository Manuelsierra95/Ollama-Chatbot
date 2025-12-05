import { Hono } from 'hono'
import { corsMiddleware } from '@/middlewares/cors'
import { logger } from 'hono/logger'
import { iaRoutes } from '@/routes/ai'

const app = new Hono()
  .basePath('/api')
  .use(logger())
  .use(corsMiddleware)
  .route('/ia', iaRoutes)

export default {
  port: 8787,
  fetch: app.fetch,
}
