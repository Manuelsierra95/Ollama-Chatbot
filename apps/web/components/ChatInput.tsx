'use client'

import type React from 'react'

import { Button } from '@workspace/ui/components/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@workspace/ui/components/dropdown-menu'
import { Textarea } from '@workspace/ui/components/textarea'
import { cn } from '@workspace/ui/lib/utils'
import {
  IconMicrophone,
  IconPaperclip,
  IconPlus,
  IconSearch,
  IconSend,
  IconSparkles,
  IconSquare,
  IconWaveSine,
  IconRobot,
} from '@tabler/icons-react'
import { useRef, useState } from 'react'
import { AVAILABLE_MODELS } from '@/config/constans'

interface ChatInputProps {
  onSend: (message: string) => void
  isLoading: boolean
  onStop: () => void
  selectedModel: string
  onModelChange: (model: string) => void
}

export function ChatInput({
  onSend,
  isLoading,
  onStop,
  selectedModel,
  onModelChange,
}: ChatInputProps) {
  const [message, setMessage] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (message.trim() && !isLoading) {
      onSend(message.trim())
      setMessage('')
      setIsExpanded(false)

      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    }
  }

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value)

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`
    }

    setIsExpanded(e.target.value.length > 100 || e.target.value.includes('\n'))
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="group/composer w-full">
      <div
        className={cn(
          'w-full max-w-2xl mx-auto bg-background dark:bg-muted/50 cursor-text overflow-clip bg-clip-padding p-2.5 shadow-lg border border-border transition-all duration-200',
          {
            'rounded-3xl grid grid-cols-1 grid-rows-[auto_1fr_auto]':
              isExpanded,
            'rounded-[28px] grid grid-cols-[auto_1fr_auto] grid-rows-[auto_1fr_auto]':
              !isExpanded,
          }
        )}
        style={{
          gridTemplateAreas: isExpanded
            ? "'header' 'primary' 'footer'"
            : "'header header header' 'leading primary trailing' '. footer .'",
        }}
      >
        <div
          className={cn('flex min-h-14 items-center overflow-x-hidden px-1.5', {
            'px-2 py-1 mb-0': isExpanded,
            '-my-2.5': !isExpanded,
          })}
          style={{ gridArea: 'primary' }}
        >
          <div className="flex-1 overflow-auto max-h-52">
            <Textarea
              ref={textareaRef}
              value={message}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything"
              className="min-h-0 resize-none rounded-none border-0 p-0 text-base placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 scrollbar-thin dark:bg-transparent"
              rows={1}
            />
          </div>
        </div>

        <div
          className={cn('flex', { hidden: isExpanded })}
          style={{ gridArea: 'leading' }}
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-full hover:bg-accent outline-none ring-0"
              >
                <IconPlus className="size-6 text-muted-foreground" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="start"
              className="max-w-xs rounded-2xl p-1.5"
            >
              <DropdownMenuGroup className="space-y-1">
                <DropdownMenuItem className="rounded-[calc(1rem-6px)]" disabled>
                  <IconPaperclip size={20} className="opacity-60" />
                  Añadir archivo
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="rounded-[calc(1rem-6px)]"
                  onClick={() => {}}
                >
                  <div className="flex items-center gap-2">
                    <IconSparkles size={20} className="opacity-60" />
                    Modo agente
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="rounded-[calc(1rem-6px)]"
                  onClick={() => {}}
                >
                  <IconSearch size={20} className="opacity-60" />
                  Búsqueda profunda
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div
          className="flex items-center gap-2"
          style={{ gridArea: isExpanded ? 'footer' : 'trailing' }}
        >
          <div className="ms-auto flex items-center gap-1.5">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-9 rounded-full px-3 hover:bg-accent"
                >
                  <IconRobot className="size-4 text-muted-foreground mr-1" />
                  <span className="text-xs text-muted-foreground">
                    {AVAILABLE_MODELS.find((m) => m.value === selectedModel)
                      ?.label || selectedModel}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-2xl p-1.5">
                <DropdownMenuGroup className="space-y-1">
                  {AVAILABLE_MODELS.map((model) => (
                    <DropdownMenuItem
                      key={model.value}
                      onClick={() => onModelChange(model.value)}
                      className="rounded-[calc(1rem-6px)]"
                    >
                      <span
                        className={cn(
                          'text-sm',
                          selectedModel === model.value && 'font-semibold'
                        )}
                      >
                        {model.label}
                      </span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-full hover:bg-accent"
              disabled
            >
              <IconMicrophone className="size-5 text-muted-foreground" />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 rounded-full hover:bg-accent relative"
              disabled
            >
              <IconWaveSine className="size-5 text-muted-foreground" />
            </Button>

            {isLoading ? (
              <Button
                type="button"
                size="icon"
                onClick={onStop}
                variant="destructive"
                className="h-9 w-9 rounded-full"
              >
                <IconSquare className="size-5" />
              </Button>
            ) : (
              message.trim() && (
                <Button
                  type="submit"
                  size="icon"
                  className="h-9 w-9 rounded-full"
                >
                  <IconSend className="size-5" />
                </Button>
              )
            )}
          </div>
        </div>
      </div>
    </form>
  )
}
