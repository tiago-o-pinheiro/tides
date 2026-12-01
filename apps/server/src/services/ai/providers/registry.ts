import { openAiCompatibleAdapter } from './openai-compatible'
import type { AiProviderAdapter } from './types'

export type AiProviderName = 'openai' | 'openrouter' | 'gemini'

export type AiProviderEntry = {
  adapter: AiProviderAdapter
  baseUrl: string
  keyEnv: string
  defaultModel?: string
}

export const AI_PROVIDERS: Readonly<Record<AiProviderName, AiProviderEntry>> = {
  openai: {
    adapter: openAiCompatibleAdapter,
    baseUrl: 'https://api.openai.com/v1',
    keyEnv: 'OPENAI_API_KEY',
    defaultModel: 'gpt-4o-mini',
  },
  openrouter: {
    adapter: openAiCompatibleAdapter,
    baseUrl: 'https://openrouter.ai/api/v1',
    keyEnv: 'OPENROUTER_API_KEY',
  },
  gemini: {
    adapter: openAiCompatibleAdapter,
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    keyEnv: 'GEMINI_API_KEY',
  },
}

export const isAiProviderName = (value: string): value is AiProviderName =>
  Object.hasOwn(AI_PROVIDERS, value)
