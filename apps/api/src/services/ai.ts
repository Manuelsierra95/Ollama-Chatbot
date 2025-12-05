import type { ChatRequest } from '@/schemas/ai'
import { createOllama } from 'ollama-ai-provider-v2'
import {
  generateText,
  streamText,
  createUIMessageStream,
  createUIMessageStreamResponse,
} from 'ai'
import {
  SYSTEM_PROMPT,
  OLLAMA_API_URL,
  AVAILABLE_MODELS,
} from '@/config/constans'

const ollama = createOllama()

export async function getExistingModels() {
  const res = await fetch(`${OLLAMA_API_URL}/tags`)
  const data = await res.json()
  return data.models
}

async function checkModelExists(model: string) {
  if (!AVAILABLE_MODELS.includes(model)) {
    throw new Error('Modelo no disponible')
  }

  const existingModels = await getExistingModels()

  console.log('Modelos existentes:', existingModels)

  if (existingModels.map((m: any) => m.name).includes(model)) {
    return true
  }

  return false
}

async function* pullModel(model: string) {
  const res = await fetch(`${OLLAMA_API_URL}/pull`, {
    method: 'POST',
    body: JSON.stringify({ name: model }),
  })

  const reader = res.body!.getReader()
  const decoder = new TextDecoder()

  while (true) {
    const { value, done } = await reader.read()
    if (done) break

    const chunk = decoder.decode(value, { stream: true })

    for (const line of chunk.trim().split('\n')) {
      try {
        yield JSON.parse(line)
      } catch {}
    }
  }
}

export async function sendChatMessageStream(data: ChatRequest) {
  try {
    const { messages, model = 'llama:latest' } = data

    if (!messages || messages.length === 0) {
      throw new Error('Se requiere al menos un mensaje')
    }

    const stream = createUIMessageStream({
      execute: async ({ writer }) => {
        const modelExists = await checkModelExists(model)

        if (!modelExists) {
          writer.write({
            type: 'text-delta' as const,
            delta: `Modelo ${model} no encontrado. Iniciando descarga...\n\n`,
            id: 'download-start',
          })

          pullModel(model)

          writer.write({
            type: 'text-delta' as const,
            delta: `✅ Descarga completada. Procesando tu mensaje...\n\n`,
            id: 'download-complete',
          })
        }

        const start = performance.now()

        const result = streamText({
          system: SYSTEM_PROMPT,
          model: ollama(model),
          messages,
        })

        writer.merge(
          result.toUIMessageStream({
            sendStart: false,
            onError: (error) => {
              return error instanceof Error ? error.message : String(error)
            },
            onFinish: async () => {
              const end = performance.now()
              const durationMs = end - start
              const usage = await result.usage

              const finishPayload = {
                type: `data-custom` as const,
                data: {
                  usage,
                  totalDuration: durationMs,
                },
              }

              writer.write(finishPayload)
            },
          })
        )
      },
    })

    return createUIMessageStreamResponse({ stream })
  } catch (error) {
    const stream = createUIMessageStream({
      execute: async ({ writer }) => {
        writer.write({
          type: 'error',
          errorText: error instanceof Error ? error.message : String(error),
        })
      },
    })

    return createUIMessageStreamResponse({ stream })
  }
}
