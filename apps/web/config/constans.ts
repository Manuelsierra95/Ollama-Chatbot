import { MessageSquare, Lightbulb, Code, FileText } from 'lucide-react'

export const API_URL = 'http://localhost:8787/api'

export const AVAILABLE_MODELS = [
  { value: 'llama2:latest', label: 'Llama 2' },
  { value: 'deepseek-r1:latest', label: 'Deepseek R1' },
  { value: 'gemma3:latest', label: 'Gemma 3' },
  { value: 'qwen3:latest', label: 'Qwen 3' },
  { value: 'codellama:latest', label: 'Code Llama' },
]

export const SUGGESTIONS = [
  {
    icon: Lightbulb,
    title: '¿Qué puedes hacer?',
    description: 'Descubre las capacidades del asistente',
  },
  {
    icon: Code,
    title: 'Ayuda con código',
    description: 'Explícame cómo funciona un hook de React',
  },
  {
    icon: FileText,
    title: 'Redactar texto',
    description: 'Escribe un email profesional',
  },
  {
    icon: MessageSquare,
    title: 'Hacer preguntas',
    description: '¿Cuáles son las mejores prácticas en TypeScript?',
  },
]
