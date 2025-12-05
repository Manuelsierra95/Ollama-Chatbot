'use client'

import { ChatInput } from '@/components/ChatInput'
import { ChatHeader } from '@/components/ChatHeader'
import { ChatMessage, type Message } from '@/components/ChatMessage'
import { EmptyState } from '@/components/EmptyState'
import { TypingIndicator } from '@/components/typing-indicator'
import { useChatStream } from '@/hooks/useChatStream'
import { useEffect, useRef, useState } from 'react'

export function ChatBot() {
  const [messages, setMessages] = useState<Message[]>([])
  const [selectedModel, setSelectedModel] = useState('llama2:latest')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { sendMessage, stopStreaming, isLoading, streamingMessage } =
    useChatStream({
      messages,
      onMessage: (message) => {
        setMessages((prev) => [...prev, message])
      },
      onError: (error) => {
        console.error('Error:', error)
      },
    })

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleNewChat = () => {
    setMessages([])
  }

  const handleSendMessage = async (content: string) => {
    await sendMessage(content, selectedModel)
  }

  const handleStop = () => {
    stopStreaming()
  }

  return (
    <div className="relative flex h-screen flex-col bg-background">
      <ChatHeader onNewChat={handleNewChat} />
      <main className="relative flex flex-1 flex-col overflow-hidden">
        <div className="absolute inset-0 overflow-y-auto">
          {messages.length === 0 ? (
            <EmptyState onSuggestionClick={handleSendMessage} />
          ) : (
            <div className="mx-auto max-w-3xl py-4 pb-40">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {streamingMessage && (
                <ChatMessage
                  message={{
                    id: 'streaming',
                    content: streamingMessage,
                    role: 'assistant',
                    timestamp: new Date(),
                  }}
                />
              )}
              {isLoading && !streamingMessage && <TypingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>
        <div className="fixed bottom-0 left-0 right-0 z-10 flex justify-center bg-transparent pb-12">
          <div className="w-full max-w-3xl px-4">
            <ChatInput
              onSend={handleSendMessage}
              isLoading={isLoading}
              onStop={handleStop}
              selectedModel={selectedModel}
              onModelChange={setSelectedModel}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
