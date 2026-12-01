import type { SupportedLocale } from '@tides/translations'
import type { AiInsightResult } from './parse-ai-json'

export const moodLessFallback: Record<SupportedLocale, AiInsightResult> = {
  en: {
    title: 'In your own words',
    body: 'What you wrote today stays here, just as you left it.',
  },
  es: {
    title: 'Con tus palabras.',
    body: 'Lo que has escrito hoy se queda aquí, tal como lo has dejado.',
  },
  'pt-br': {
    title: 'Com suas palavras.',
    body: 'O que você escreveu hoje fica aqui, do jeito que você deixou.',
  },
}

export const buildMoodLessFallback = (locale: SupportedLocale): AiInsightResult => moodLessFallback[locale]
