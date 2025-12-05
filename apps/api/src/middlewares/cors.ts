import { cors } from 'hono/cors'
import type { MiddlewareHandler } from 'hono'
import { ORIGINS } from '@/config/constans'

export const corsMiddleware: MiddlewareHandler = async (c, next) => {
  return cors({
    origin: ORIGINS,
    allowMethods: ['GET', 'POST', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
    exposeHeaders: ['Content-Length', 'X-Kuma-Revision'],
    maxAge: 600,
    credentials: true,
  })(c, next)
}
