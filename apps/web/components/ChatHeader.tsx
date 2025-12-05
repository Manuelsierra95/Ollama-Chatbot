'use client'

import { Button } from '@workspace/ui/components/button'
import { MessageSquarePlus } from 'lucide-react'

interface ChatHeaderProps {
  onNewChat: () => void
}

export function ChatHeader({ onNewChat }: ChatHeaderProps) {
  return (
    <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 items-center justify-between px-5">
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-semibold">Ollama Chat</h1>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onNewChat}
          className="gap-2"
        >
          <MessageSquarePlus className="h-4 w-4" />
          Nueva conversación
        </Button>
      </div>
    </header>
  )
}
