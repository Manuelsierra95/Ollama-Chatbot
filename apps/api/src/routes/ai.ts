import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { getExistingModels, sendChatMessageStream } from '@/services/ai'
import { chatRequestSchema } from '@/schemas/ai'

export const iaRoutes = new Hono()
  .get('/models', async (c) => {
    const result = await getExistingModels()
    return c.json(result)
  })
  .post('/chat/stream', zValidator('json', chatRequestSchema), async (c) => {
    const chatData = c.req.valid('json')
    console.log('chatData:', chatData)
    return sendChatMessageStream(chatData)
  })
