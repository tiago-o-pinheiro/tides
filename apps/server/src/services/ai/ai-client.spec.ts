import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const recordAiUsage = vi.hoisted(() => vi.fn())
vi.mock('./ai-usage-recorder', () => ({ recordAiUsage }))

import { callAi, callAiRaw, isAiConfigured, stripJsonFence } from './ai-client'
import { aiSettings } from './config'
import type { AiSurface } from './effort'
import { RateLimitedError } from './errors'

const AI_ENV_KEYS = [
  'AI_PROVIDER',
  'AI_MODEL_LIGHT',
  'AI_MODEL_STANDARD',
  'AI_MODEL_DEEP',
  'AI_MODEL_READING',
  'AI_MODEL_REPLY',
  'AI_MODEL_VERIFY',
  'OPENAI_API_KEY',
  'OPENAI_MODEL',
  'OPENAI_MODEL_PREMIUM',
  'OPENROUTER_API_KEY',
  'GEMINI_API_KEY',
] as const

const originalFetch = globalThis.fetch

type FetchMock = ReturnType<typeof vi.fn>

const mockFetch = (status: number, body: unknown = {}): FetchMock => {
  const fetchMock = vi.fn(
    async () =>
      ({
        ok: status >= 200 && status < 300,
        status,
        json: async () => body,
      }) as unknown as Response,
  )
  globalThis.fetch = fetchMock as unknown as typeof fetch
  return fetchMock
}

const completion = (content: string = JSON.stringify({ title: 'T', body: 'B' })) => ({
  choices: [{ message: { content } }],
  usage: { prompt_tokens: 100, completion_tokens: 40, total_tokens: 140 },
})

const sentRequest = (fetchMock: FetchMock): { url: string; headers: unknown; model: string } => {
  const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit]
  return {
    url,
    headers: init.headers,
    model: (JSON.parse(init.body as string) as { model: string }).model,
  }
}

const signal = (): AbortSignal => AbortSignal.timeout(1000)

const makeLog = () => ({ info: vi.fn(), warn: vi.fn() })

beforeEach(() => {
  recordAiUsage.mockReset()
  for (const key of AI_ENV_KEYS) vi.stubEnv(key, undefined)
  vi.stubEnv('OPENAI_API_KEY', 'test-key')
})

afterEach(() => {
  globalThis.fetch = originalFetch
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('[callAiRaw] the model follows the job', () => {
  const SURFACE_MODEL: ReadonlyArray<[AiSurface, string]> = [
    ['memory-daily', 'light-model'],
    ['memory-mindset', 'light-model'],
    ['memory-backfill', 'light-model'],
    ['memory-reextract', 'light-model'],
    ['insight-daily', 'standard-model'],
    ['mindset', 'standard-model'],
    ['insight-weekly', 'deep-model'],
    ['horoscope', 'deep-model'],
    ['natal-story', 'deep-model'],
  ]

  it.each(SURFACE_MODEL)('Given the %s surface, should call %s', async (surface, expectedModel) => {
    vi.stubEnv('AI_MODEL_LIGHT', 'light-model')
    vi.stubEnv('AI_MODEL_STANDARD', 'standard-model')
    vi.stubEnv('AI_MODEL_DEEP', 'deep-model')
    const fetchMock = mockFetch(200, completion())

    await callAiRaw('system', 'user', signal(), { surface })

    expect(sentRequest(fetchMock).model).toBe(expectedModel)
  })

  it.each(SURFACE_MODEL)(
    "Given prod's env and the %s surface, should call gpt-4o-mini on OpenAI",
    async (surface) => {
      const fetchMock = mockFetch(200, completion())

      await callAiRaw('system', 'user', signal(), { surface })

      const sent = sentRequest(fetchMock)
      expect(sent.url).toBe('https://api.openai.com/v1/chat/completions')
      expect(sent.model).toBe('gpt-4o-mini')
    },
  )

  it("Given a different provider, should call that provider's endpoint with its own key", async () => {
    vi.stubEnv('AI_PROVIDER', 'openrouter')
    vi.stubEnv('OPENROUTER_API_KEY', 'sk-or')
    vi.stubEnv('AI_MODEL_STANDARD', 'google/gemini-2.5-flash')
    const fetchMock = mockFetch(200, completion())

    await callAiRaw('system', 'user', signal(), { surface: 'insight-daily' })

    expect(sentRequest(fetchMock)).toEqual({
      url: 'https://openrouter.ai/api/v1/chat/completions',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer sk-or' },
      model: 'google/gemini-2.5-flash',
    })
  })
})

describe('[callAiRaw] not configured', () => {
  it('Given a stale AI_PROVIDER=ollama, should return null without fetching', async () => {
    vi.stubEnv('AI_PROVIDER', 'ollama')
    const fetchMock = mockFetch(200, completion())

    expect(await callAiRaw('system', 'user', signal(), { surface: 'insight-daily' })).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("Given the provider's key is missing, should return null without fetching", async () => {
    vi.stubEnv('OPENAI_API_KEY', undefined)
    const fetchMock = mockFetch(200, completion())

    expect(await callAiRaw('system', 'user', signal(), { surface: 'insight-daily' })).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('Given a non-OpenAI provider with no model, should return null without fetching', async () => {
    vi.stubEnv('AI_PROVIDER', 'gemini')
    vi.stubEnv('GEMINI_API_KEY', 'g-key')
    const fetchMock = mockFetch(200, completion())

    expect(await callAiRaw('system', 'user', signal(), { surface: 'insight-daily' })).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('Given a light model but no standard model, should treat AI as not configured for every surface', async () => {
    vi.stubEnv('AI_PROVIDER', 'gemini')
    vi.stubEnv('GEMINI_API_KEY', 'g-key')
    vi.stubEnv('AI_MODEL_LIGHT', 'gemini-2.5-flash-lite')
    const fetchMock = mockFetch(200, completion())

    expect(await callAiRaw('system', 'user', signal(), { surface: 'memory-daily' })).toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})

describe('[callAiRaw] provider outcomes', () => {
  it('Given an HTTP 429, should throw RateLimitedError', async () => {
    mockFetch(429)

    await expect(
      callAiRaw('system', 'user', signal(), { surface: 'insight-daily' }),
    ).rejects.toBeInstanceOf(RateLimitedError)
  })

  it('Given a non-429 failure status, should return null and warn ai.provider_error without the body', async () => {
    mockFetch(404, { error: { message: 'The model `gpt-5-typo` does not exist' } })
    const log = makeLog()

    const result = await callAiRaw('secret system', 'secret user', signal(), {
      surface: 'mindset',
      log,
    })

    expect(result).toBeNull()
    expect(log.warn).toHaveBeenCalledTimes(1)
    const [fields, message] = log.warn.mock.calls[0] as [Record<string, unknown>, string]
    expect(fields).toEqual({
      event: 'ai.provider_error',
      surface: 'mindset',
      provider: 'openai',
      model: 'gpt-4o-mini',
      status: 404,
    })
    expect(JSON.stringify([fields, message])).not.toMatch(/gpt-5-typo|secret|test-key/)
  })

  it('Given a non-429 failure status and no log, should return null without throwing', async () => {
    mockFetch(500)

    await expect(
      callAiRaw('system', 'user', signal(), { surface: 'insight-daily' }),
    ).resolves.toBeNull()
  })

  it('Given a log, should record ai_cogs with the surface, provider, effort, model and tokens', async () => {
    vi.stubEnv('AI_MODEL_DEEP', 'deep-model')
    mockFetch(200, completion())
    const log = makeLog()

    await callAiRaw('system', 'user', signal(), { surface: 'horoscope', log })

    expect(log.info).toHaveBeenCalledWith(
      {
        event: 'ai_cogs',
        surface: 'horoscope',
        provider: 'openai',
        effort: 'deep',
        model: 'deep-model',
        promptTokens: 100,
        completionTokens: 40,
        totalTokens: 140,
      },
      '[ai] cogs',
    )
  })

  it('Given a completion without usage, should not record ai_cogs', async () => {
    mockFetch(200, { choices: [{ message: { content: '{}' } }] })
    const log = makeLog()

    await callAiRaw('system', 'user', signal(), { surface: 'insight-daily', log })

    expect(log.info).not.toHaveBeenCalled()
  })

  it('Given the model wraps its JSON in a fence, should return the bare JSON', async () => {
    mockFetch(200, completion('```json\n{"title":"T","body":"B"}\n```'))

    expect(await callAiRaw('system', 'user', signal(), { surface: 'insight-daily' })).toBe(
      '{"title":"T","body":"B"}',
    )
  })
})

describe('[callAiRaw] reading model', () => {
  it('Given AI_MODEL_READING, should send insight-daily to it and mindset to the standard model', async () => {
    vi.stubEnv('AI_MODEL_STANDARD', 'standard-model')
    vi.stubEnv('AI_MODEL_READING', 'reading-model')
    const fetchMock = mockFetch(200, completion())

    await callAiRaw('system', 'user', signal(), { surface: 'insight-daily' })
    await callAiRaw('system', 'user', signal(), { surface: 'mindset' })

    const models = fetchMock.mock.calls.map(
      ([, init]) => (JSON.parse((init as RequestInit).body as string) as { model: string }).model,
    )
    expect(models).toEqual(['reading-model', 'standard-model'])
  })

  it('Given AI_MODEL_READING unset, should send insight-daily to the standard model', async () => {
    vi.stubEnv('AI_MODEL_STANDARD', 'standard-model')
    const fetchMock = mockFetch(200, completion())

    await callAiRaw('system', 'user', signal(), { surface: 'insight-daily' })

    const body = JSON.parse((fetchMock.mock.calls[0]?.[1] as RequestInit).body as string) as { model: string }
    expect(body.model).toBe('standard-model')
  })
})

describe('[callAiRaw] reply model', () => {
  it('Given AI_MODEL_REPLY, should send entry-reply to it and the reply answer and verifier elsewhere', async () => {
    vi.stubEnv('AI_MODEL_STANDARD', 'standard-model')
    vi.stubEnv('AI_MODEL_DEEP', 'deep-model')
    vi.stubEnv('AI_MODEL_VERIFY', 'verify-model')
    vi.stubEnv('AI_MODEL_REPLY', 'reply-model')
    const fetchMock = mockFetch(200, completion())

    await callAiRaw('system', 'user', signal(), { surface: 'entry-reply' })
    await callAiRaw('system', 'user', signal(), { surface: 'entry-reply-answer' })
    await callAiRaw('system', 'user', signal(), { surface: 'entry-reply-verify' })

    const models = fetchMock.mock.calls.map(
      ([, init]) => (JSON.parse((init as RequestInit).body as string) as { model: string }).model,
    )
    expect(models).toEqual(['reply-model', 'deep-model', 'verify-model'])
  })

  it('Given AI_MODEL_REPLY unset, should send entry-reply to the standard model as before', async () => {
    vi.stubEnv('AI_MODEL_STANDARD', 'standard-model')
    const fetchMock = mockFetch(200, completion())

    await callAiRaw('system', 'user', signal(), { surface: 'entry-reply' })

    const body = JSON.parse((fetchMock.mock.calls[0]?.[1] as RequestInit).body as string) as { model: string }
    expect(body.model).toBe('standard-model')
  })
})

describe('[callAiRaw] usage counters', () => {
  it('Given a completed call, should count it with its surface, provider, model and usage', async () => {
    vi.stubEnv('AI_MODEL_DEEP', 'deep-model')
    mockFetch(200, completion())

    const result = await callAiRaw('system', 'user', signal(), { surface: 'natal-story' })

    expect(result).toBe(JSON.stringify({ title: 'T', body: 'B' }))
    expect(recordAiUsage).toHaveBeenCalledTimes(1)
    expect(recordAiUsage).toHaveBeenCalledWith(
      { surface: 'natal-story', provider: 'openai', model: 'deep-model' },
      {
        kind: 'completed',
        usage: { promptTokens: 100, completionTokens: 40, totalTokens: 140 },
      },
    )
  })

  it('Given a completion without usage, should still count the call', async () => {
    mockFetch(200, { choices: [{ message: { content: '{}' } }] })

    await callAiRaw('system', 'user', signal(), { surface: 'insight-daily' })

    expect(recordAiUsage).toHaveBeenCalledWith(
      { surface: 'insight-daily', provider: 'openai', model: 'gpt-4o-mini' },
      { kind: 'completed', usage: null },
    )
  })

  it('Given a failure status, should count a failure and return null as before', async () => {
    mockFetch(503)

    expect(await callAiRaw('system', 'user', signal(), { surface: 'mindset' })).toBeNull()
    expect(recordAiUsage).toHaveBeenCalledTimes(1)
    expect(recordAiUsage).toHaveBeenCalledWith(
      { surface: 'mindset', provider: 'openai', model: 'gpt-4o-mini' },
      { kind: 'failed' },
    )
  })

  it('Given the provider throws, should count a failure and rethrow the same error', async () => {
    mockFetch(429)

    await expect(
      callAiRaw('system', 'user', signal(), { surface: 'insight-daily' }),
    ).rejects.toBeInstanceOf(RateLimitedError)
    expect(recordAiUsage).toHaveBeenCalledWith(expect.anything(), { kind: 'failed' })
  })

  it('Given AI is not configured, should count nothing because no call was made', async () => {
    vi.stubEnv('OPENAI_API_KEY', undefined)
    mockFetch(200, completion())

    await callAiRaw('system', 'user', signal(), { surface: 'insight-daily' })

    expect(recordAiUsage).not.toHaveBeenCalled()
  })
})

describe('[callAi]', () => {
  it('Given a valid completion, should return the parsed insight', async () => {
    mockFetch(200, completion())

    expect(await callAi('system', 'user', signal(), { surface: 'insight-daily' })).toEqual({
      title: 'T',
      body: 'B',
    })
  })

  it('Given a fenced completion, should still parse it', async () => {
    mockFetch(200, completion('```json\n{"title":"T","body":"B"}\n```'))

    expect(await callAi('system', 'user', signal(), { surface: 'mindset' })).toEqual({
      title: 'T',
      body: 'B',
    })
  })

  it('Given empty content, should return null', async () => {
    mockFetch(200, completion(''))

    expect(await callAi('system', 'user', signal(), { surface: 'insight-daily' })).toBeNull()
  })

  it('Given a non-OK status, should return null', async () => {
    mockFetch(500)

    expect(await callAi('system', 'user', signal(), { surface: 'insight-daily' })).toBeNull()
  })
})

describe('[stripJsonFence]', () => {
  it('Given bare JSON, should leave it untouched', () => {
    expect(stripJsonFence(' {"a":1} ')).toBe(' {"a":1} ')
  })

  it.each([
    ['```json\n{"a":1}\n```', '{"a":1}'],
    ['```JSON\n{"a":1}\n```', '{"a":1}'],
    ['```\n{"a":1}\n```', '{"a":1}'],
    ['  ```json {"a":1}```  \n', '{"a":1}'],
    ['```json\n{\n  "a": "x```y"\n}\n```', '{\n  "a": "x```y"\n}'],
  ])('Given %j, should return %j', (raw, expected) => {
    expect(stripJsonFence(raw)).toBe(expected)
  })
})

describe('[isAiConfigured]', () => {
  it("Given prod's env, should be configured", () => {
    expect(isAiConfigured()).toBe(true)
  })

  it('Given an unknown provider, should not be configured', () => {
    vi.stubEnv('AI_PROVIDER', 'ollama')
    expect(isAiConfigured()).toBe(false)
  })

  it("Given the provider's key is missing, should not be configured", () => {
    vi.stubEnv('AI_PROVIDER', 'openrouter')
    vi.stubEnv('AI_MODEL_STANDARD', 'some/model')
    expect(isAiConfigured()).toBe(false)
  })

  it('Given a non-OpenAI provider without a standard model, should not be configured', () => {
    vi.stubEnv('AI_PROVIDER', 'openrouter')
    vi.stubEnv('OPENROUTER_API_KEY', 'sk-or')
    expect(isAiConfigured()).toBe(false)
  })

  it('Given explicit settings, should judge those rather than the env', () => {
    vi.stubEnv('AI_PROVIDER', 'ollama')
    const configured = {
      ...aiSettings(),
      provider: 'openai' as const,
      apiKey: 'k',
      models: { light: 'm', standard: 'm', deep: 'm', reading: 'm', reply: 'm', verify: 'm' },
    }

    expect(isAiConfigured(configured)).toBe(true)
  })
})
