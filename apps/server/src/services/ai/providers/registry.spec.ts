import { describe, expect, it } from 'vitest'
import { AI_PROVIDERS, isAiProviderName } from './registry'

describe('[isAiProviderName]', () => {
  it.each(['openai', 'openrouter', 'gemini'])('Given %s, should recognise it', (name) => {
    expect(isAiProviderName(name)).toBe(true)
  })

  it.each(['ollama', 'anthropic', '', 'toString', 'constructor', '__proto__'])(
    'Given %j, should not recognise it',
    (name) => {
      expect(isAiProviderName(name)).toBe(false)
    },
  )
})

describe('[AI_PROVIDERS]', () => {
  it.each(Object.entries(AI_PROVIDERS))(
    'Given %s, should carry an https base URL without a trailing slash',
    (_name, entry) => {
      expect(entry.baseUrl).toMatch(/^https:\/\/[^\s]+[^/]$/)
    },
  )

  it('Given openai, should default its model to gpt-4o-mini', () => {
    expect(AI_PROVIDERS.openai.defaultModel).toBe('gpt-4o-mini')
  })
})
