import { z } from 'zod'

export const chatRequestSchema = z.object({
  model: z.string(),
  messages: z.array(
    z.object({
      role: z.enum(['user', 'assistant', 'system']),
      content: z.string(),
    })
  ),
})

export type ChatRequest = z.infer<typeof chatRequestSchema>
