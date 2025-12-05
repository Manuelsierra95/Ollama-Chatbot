import { API_URL } from '@/config/constans'
import { useState, useCallback, useRef } from 'react'

export interface Message {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
}

interface UseChatStreamOptions {
  onMessage?: (message: Message) => void
  onError?: (error: Error) => void
  messages?: Message[]
}

export function useChatStream(options?: UseChatStreamOptions) {
  const [isLoading, setIsLoading] = useState(false)
  const [streamingMessage, setStreamingMessage] = useState('')
  const abortControllerRef = useRef<AbortController | null>(null)
  const currentStreamingTextRef = useRef<string>('')

  const sendMessage = useCallback(
    async (content: string, model: string = 'llama2:latest') => {
      setIsLoading(true)
      setStreamingMessage('')
      currentStreamingTextRef.current = ''

      abortControllerRef.current = new AbortController()

      const userMessage: Message = {
        id: crypto.randomUUID(),
        content,
        role: 'user',
        timestamp: new Date(),
      }

      options?.onMessage?.(userMessage)

      try {
        const messageHistory = options?.messages || []
        const apiMessages = messageHistory.map((msg) => ({
          role: msg.role,
          content: msg.content,
        }))

        apiMessages.push({
          role: 'user',
          content,
        })

        const response = await fetch(`${API_URL}/ia/chat/stream`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model,
            messages: apiMessages,
          }),
          signal: abortControllerRef.current.signal,
        })

        if (!response.ok) {
          throw new Error('Error al enviar el mensaje')
        }

        const reader = response.body?.getReader()
        const decoder = new TextDecoder()
        let fullText = ''
        let streamError: string | null = null

        if (!reader) {
          throw new Error('No se pudo leer el stream')
        }

        while (true) {
          const { done, value } = await reader.read()

          if (done) {
            break
          }

          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split('\n')

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const jsonStr = line.substring(6).trim()

              if (jsonStr && jsonStr !== '[DONE]') {
                try {
                  const parsed = JSON.parse(jsonStr)

                  if (parsed.type === 'error') {
                    streamError = parsed.errorText || 'Error desconocido'
                  } else if (parsed.type === 'text-delta' && parsed.delta) {
                    fullText += parsed.delta
                    currentStreamingTextRef.current = fullText
                    setStreamingMessage(fullText)
                  }
                } catch {}
              }
            }
          }
        }

        if (streamError) {
          throw new Error(streamError)
        }

        const assistantMessage: Message = {
          id: crypto.randomUUID(),
          content: fullText,
          role: 'assistant',
          timestamp: new Date(),
        }

        options?.onMessage?.(assistantMessage)
        setStreamingMessage('')
      } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') {
          if (currentStreamingTextRef.current) {
            const partialMessage: Message = {
              id: crypto.randomUUID(),
              content: currentStreamingTextRef.current,
              role: 'assistant',
              timestamp: new Date(),
            }
            options?.onMessage?.(partialMessage)
          }
          setStreamingMessage('')
          setIsLoading(false)
          currentStreamingTextRef.current = ''
          return
        }

        const errorObj =
          error instanceof Error ? error : new Error('Error desconocido')
        options?.onError?.(errorObj)

        const errorMessage: Message = {
          id: crypto.randomUUID(),
          content: 'Lo siento, hubo un error al procesar tu mensaje.',
          role: 'assistant',
          timestamp: new Date(),
        }

        options?.onMessage?.(errorMessage)
        setStreamingMessage('')
      } finally {
        setIsLoading(false)
        abortControllerRef.current = null
        currentStreamingTextRef.current = ''
      }
    },
    [options]
  )

  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
    }
    setIsLoading(false)
    setStreamingMessage('')
  }, [])

  return {
    sendMessage,
    stopStreaming,
    isLoading,
    streamingMessage,
  }
}
