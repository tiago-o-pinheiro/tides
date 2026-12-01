import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { aiSettings } from './config'

const AI_ENV_KEYS = [
  'AI_PROVIDER',
  'AI_MODEL_LIGHT',
  'AI_MODEL_STANDARD',
  'AI_MODEL_DEEP',
  'AI_MODEL_READING',
  'AI_MODEL_REPLY',
  'AI_MODEL_VERIFY',
  'AI_TIMEOUT_MS',
  'OPENAI_API_KEY',
  'OPENAI_MODEL',
  'OPENAI_MODEL_PREMIUM',
  'OPENROUTER_API_KEY',
  'GEMINI_API_KEY',
] as const

beforeEach(() => {
  for (const key of AI_ENV_KEYS) vi.stubEnv(key, undefined)
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[aiSettings] provider', () => {
  it('Given AI_PROVIDER unset, should default to openai', () => {
    expect(aiSettings().provider).toBe('openai')
  })

  it('Given AI_PROVIDER set to an empty string, should fall back to the openai default', () => {
    vi.stubEnv('AI_PROVIDER', '')
    expect(aiSettings().provider).toBe('openai')
  })

  it.each(['openai', 'openrouter', 'gemini'] as const)('Given AI_PROVIDER=%s, should return it', (name) => {
    vi.stubEnv('AI_PROVIDER', name)
    expect(aiSettings().provider).toBe(name)
  })

  it('Given AI_PROVIDER=ollama left over from an old .env, should resolve to null (canned fallback), never throw', () => {
    vi.stubEnv('AI_PROVIDER', 'ollama')
    expect(() => aiSettings()).not.toThrow()
    expect(aiSettings().provider).toBeNull()
  })

  it('Given an unrecognized AI_PROVIDER value, should resolve to null with no base URL or key', () => {
    vi.stubEnv('AI_PROVIDER', 'anthropic')
    vi.stubEnv('OPENAI_API_KEY', 'sk-openai')

    const settings = aiSettings()

    expect(settings.provider).toBeNull()
    expect(settings.baseUrl).toBeNull()
    expect(settings.apiKey).toBeNull()
  })

  it('Given the env changes between calls, should read it again rather than cache it', () => {
    expect(aiSettings().provider).toBe('openai')
    vi.stubEnv('AI_PROVIDER', 'gemini')
    expect(aiSettings().provider).toBe('gemini')
  })
})

describe('[aiSettings] base URL and key', () => {
  it('Given openai, should use the OpenAI base URL and OPENAI_API_KEY', () => {
    vi.stubEnv('OPENAI_API_KEY', 'sk-openai')

    const settings = aiSettings()

    expect(settings.baseUrl).toBe('https://api.openai.com/v1')
    expect(settings.apiKey).toBe('sk-openai')
  })

  it('Given openrouter, should use OPENROUTER_API_KEY and never fall back to OPENAI_API_KEY', () => {
    vi.stubEnv('AI_PROVIDER', 'openrouter')
    vi.stubEnv('OPENAI_API_KEY', 'sk-openai')

    expect(aiSettings().apiKey).toBeNull()

    vi.stubEnv('OPENROUTER_API_KEY', 'sk-or')
    const settings = aiSettings()
    expect(settings.baseUrl).toBe('https://openrouter.ai/api/v1')
    expect(settings.apiKey).toBe('sk-or')
  })

  it('Given gemini, should use the Gemini OpenAI-compatible base URL and GEMINI_API_KEY', () => {
    vi.stubEnv('AI_PROVIDER', 'gemini')
    vi.stubEnv('GEMINI_API_KEY', 'g-key')

    const settings = aiSettings()

    expect(settings.baseUrl).toBe('https://generativelanguage.googleapis.com/v1beta/openai')
    expect(settings.apiKey).toBe('g-key')
  })

  it('Given the key env set to an empty string, should treat it as unset', () => {
    vi.stubEnv('OPENAI_API_KEY', '')
    expect(aiSettings().apiKey).toBeNull()
  })
})

describe('[aiSettings] models', () => {
  it("Given prod's env (no model variables), should resolve every effort to gpt-4o-mini", () => {
    expect(aiSettings().models).toEqual({
      light: 'gpt-4o-mini',
      standard: 'gpt-4o-mini',
      deep: 'gpt-4o-mini',
      reading: 'gpt-4o-mini',
      reply: 'gpt-4o-mini',
      verify: 'gpt-4o-mini',
    })
  })

  it('Given OPENAI_MODEL=gpt-4o-mini and OPENAI_MODEL_PREMIUM empty, should resolve every effort to gpt-4o-mini', () => {
    vi.stubEnv('AI_PROVIDER', 'openai')
    vi.stubEnv('OPENAI_MODEL', 'gpt-4o-mini')
    vi.stubEnv('OPENAI_MODEL_PREMIUM', '')

    expect(aiSettings().models).toEqual({
      light: 'gpt-4o-mini',
      standard: 'gpt-4o-mini',
      deep: 'gpt-4o-mini',
      reading: 'gpt-4o-mini',
      reply: 'gpt-4o-mini',
      verify: 'gpt-4o-mini',
    })
  })

  it('Given OPENAI_MODEL alone, should feed light and standard, and deep through standard', () => {
    vi.stubEnv('OPENAI_MODEL', 'gpt-4.1-nano')

    expect(aiSettings().models).toEqual({
      light: 'gpt-4.1-nano',
      standard: 'gpt-4.1-nano',
      deep: 'gpt-4.1-nano',
      reading: 'gpt-4.1-nano',
      reply: 'gpt-4.1-nano',
      verify: 'gpt-4.1-nano',
    })
  })

  it('Given OPENAI_MODEL_PREMIUM, should feed deep only', () => {
    vi.stubEnv('OPENAI_MODEL', 'gpt-4o-mini')
    vi.stubEnv('OPENAI_MODEL_PREMIUM', 'gpt-4o')

    expect(aiSettings().models).toEqual({
      light: 'gpt-4o-mini',
      standard: 'gpt-4o-mini',
      deep: 'gpt-4o',
      reading: 'gpt-4o-mini',
      reply: 'gpt-4o-mini',
      verify: 'gpt-4o-mini',
    })
  })

  it('Given AI_MODEL_STANDARD, should win over OPENAI_MODEL and carry light and deep with it', () => {
    vi.stubEnv('OPENAI_MODEL', 'gpt-4o-mini')
    vi.stubEnv('AI_MODEL_STANDARD', 'gpt-4.1-mini')

    expect(aiSettings().models).toEqual({
      light: 'gpt-4.1-mini',
      standard: 'gpt-4.1-mini',
      deep: 'gpt-4.1-mini',
      reading: 'gpt-4.1-mini',
      reply: 'gpt-4.1-mini',
      verify: 'gpt-4.1-mini',
    })
  })

  it('Given AI_MODEL_LIGHT, should change light only', () => {
    vi.stubEnv('AI_MODEL_LIGHT', 'gpt-4.1-nano')

    expect(aiSettings().models).toEqual({
      light: 'gpt-4.1-nano',
      standard: 'gpt-4o-mini',
      deep: 'gpt-4o-mini',
      reading: 'gpt-4o-mini',
      reply: 'gpt-4o-mini',
      verify: 'gpt-4.1-nano',
    })
  })

  it('Given AI_MODEL_DEEP, should win over OPENAI_MODEL_PREMIUM for deep only', () => {
    vi.stubEnv('OPENAI_MODEL_PREMIUM', 'gpt-4o')
    vi.stubEnv('AI_MODEL_DEEP', 'gpt-4.1')

    expect(aiSettings().models).toEqual({
      light: 'gpt-4o-mini',
      standard: 'gpt-4o-mini',
      deep: 'gpt-4.1',
      reading: 'gpt-4o-mini',
      reply: 'gpt-4o-mini',
      verify: 'gpt-4o-mini',
    })
  })

  it('Given openrouter without AI_MODEL_STANDARD, should resolve no model at all, ignoring the OpenAI legacy names', () => {
    vi.stubEnv('AI_PROVIDER', 'openrouter')
    vi.stubEnv('OPENAI_MODEL', 'gpt-4o-mini')
    vi.stubEnv('OPENAI_MODEL_PREMIUM', 'gpt-4o')

    expect(aiSettings().models).toEqual({ light: null, standard: null, deep: null, reading: null, reply: null, verify: null })
  })

  it('Given openrouter with only AI_MODEL_STANDARD, should use it for every effort', () => {
    vi.stubEnv('AI_PROVIDER', 'openrouter')
    vi.stubEnv('AI_MODEL_STANDARD', 'google/gemini-2.5-flash')

    expect(aiSettings().models).toEqual({
      light: 'google/gemini-2.5-flash',
      standard: 'google/gemini-2.5-flash',
      deep: 'google/gemini-2.5-flash',
      reading: 'google/gemini-2.5-flash',
      reply: 'google/gemini-2.5-flash',
      verify: 'google/gemini-2.5-flash',
    })
  })
})

describe('[aiSettings] moderation key', () => {
  it('Given AI_PROVIDER=openrouter, should still read the moderation key from OPENAI_API_KEY', () => {
    vi.stubEnv('AI_PROVIDER', 'openrouter')
    vi.stubEnv('OPENROUTER_API_KEY', 'sk-or')
    vi.stubEnv('OPENAI_API_KEY', 'sk-openai')

    expect(aiSettings().moderationApiKey).toBe('sk-openai')
  })

  it('Given an unknown provider, should still read the moderation key from OPENAI_API_KEY', () => {
    vi.stubEnv('AI_PROVIDER', 'ollama')
    vi.stubEnv('OPENAI_API_KEY', 'sk-openai')

    expect(aiSettings().moderationApiKey).toBe('sk-openai')
  })

  it('Given OPENAI_API_KEY unset, should leave the moderation key null', () => {
    vi.stubEnv('AI_PROVIDER', 'gemini')
    vi.stubEnv('GEMINI_API_KEY', 'g-key')

    expect(aiSettings().moderationApiKey).toBeNull()
  })
})

describe('[aiSettings] timeout', () => {
  it('Given AI_TIMEOUT_MS unset, should default to 8000', () => {
    expect(aiSettings().timeoutMs).toBe(8000)
  })

  it('Given a positive AI_TIMEOUT_MS, should use it', () => {
    vi.stubEnv('AI_TIMEOUT_MS', '15000')
    expect(aiSettings().timeoutMs).toBe(15000)
  })

  it.each(['0', '-5', 'soon'])('Given AI_TIMEOUT_MS=%j, should fall back to 8000', (raw) => {
    vi.stubEnv('AI_TIMEOUT_MS', raw)
    expect(aiSettings().timeoutMs).toBe(8000)
  })

  it('Given AI_MODEL_READING, should set the reading model alone and leave every effort as it was', () => {
    vi.stubEnv('AI_MODEL_STANDARD', 'gpt-4.1-mini')
    vi.stubEnv('AI_MODEL_DEEP', 'gpt-4.1')
    vi.stubEnv('AI_MODEL_READING', 'gpt-5.4')

    expect(aiSettings().models).toEqual({
      light: 'gpt-4.1-mini',
      standard: 'gpt-4.1-mini',
      deep: 'gpt-4.1',
      reading: 'gpt-5.4',
      reply: 'gpt-4.1-mini',
      verify: 'gpt-4.1-mini',
    })
  })

  it('Given AI_MODEL_REPLY, should set the reply model alone and leave every other effort as it was', () => {
    vi.stubEnv('AI_MODEL_STANDARD', 'gpt-4.1-mini')
    vi.stubEnv('AI_MODEL_DEEP', 'gpt-4.1')
    vi.stubEnv('AI_MODEL_REPLY', 'gpt-5.4')

    expect(aiSettings().models).toEqual({
      light: 'gpt-4.1-mini',
      standard: 'gpt-4.1-mini',
      deep: 'gpt-4.1',
      reading: 'gpt-4.1-mini',
      reply: 'gpt-5.4',
      verify: 'gpt-4.1-mini',
    })
  })

  it('Given AI_MODEL_REPLY unset or empty, should follow the standard model exactly as before', () => {
    vi.stubEnv('AI_MODEL_STANDARD', 'gpt-4.1-mini')
    expect(aiSettings().models.reply).toBe('gpt-4.1-mini')

    vi.stubEnv('AI_MODEL_REPLY', '')
    expect(aiSettings().models.reply).toBe('gpt-4.1-mini')
  })

  it('Given AI_MODEL_VERIFY unset or empty, should follow the light model; set, should win', () => {
    vi.stubEnv('AI_MODEL_LIGHT', 'gpt-4.1-mini')
    expect(aiSettings().models.verify).toBe('gpt-4.1-mini')

    vi.stubEnv('AI_MODEL_VERIFY', '')
    expect(aiSettings().models.verify).toBe('gpt-4.1-mini')

    vi.stubEnv('AI_MODEL_VERIFY', 'gpt-5.4-mini')
    expect(aiSettings().models.verify).toBe('gpt-5.4-mini')
    expect(aiSettings().models.light).toBe('gpt-4.1-mini')
  })

  it('Given AI_MODEL_READING unset or empty, should follow the standard model', () => {
    vi.stubEnv('AI_MODEL_STANDARD', 'gpt-4.1-mini')
    expect(aiSettings().models.reading).toBe('gpt-4.1-mini')

    vi.stubEnv('AI_MODEL_READING', '')
    expect(aiSettings().models.reading).toBe('gpt-4.1-mini')
  })
})
