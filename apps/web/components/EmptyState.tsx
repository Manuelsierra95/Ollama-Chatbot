'use client'

import { Button } from '@workspace/ui/components/button'
import { MessageSquare } from 'lucide-react'
import { SUGGESTIONS } from '@/config/constans'

interface EmptyStateProps {
  onSuggestionClick: (message: string) => void
}

export function EmptyState({ onSuggestionClick }: EmptyStateProps) {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="mx-auto max-w-3xl px-4">
        <div className="text-center">
          <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <MessageSquare className="h-8 w-8 text-primary" />
          </div>
          <h2 className="mb-2 text-2xl font-semibold">
            ¿En qué puedo ayudarte hoy?
          </h2>
          <p className="mb-8 text-muted-foreground">
            Selecciona una sugerencia o escribe tu propia pregunta
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {SUGGESTIONS.map((suggestion, index) => (
            <Button
              key={index}
              variant="outline"
              className="h-auto flex-col items-start gap-2 p-4 text-left"
              onClick={() => onSuggestionClick(suggestion.description)}
            >
              <div className="flex items-center gap-2">
                <suggestion.icon className="h-4 w-4 text-primary" />
                <span className="font-medium">{suggestion.title}</span>
              </div>
              <span className="text-sm text-muted-foreground">
                {suggestion.description}
              </span>
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}
