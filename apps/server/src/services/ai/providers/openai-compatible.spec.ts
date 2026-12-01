import { afterEach, describe, expect, it, vi } from 'vitest'
import { RateLimitedError } from '../errors'
import { openAiCompatibleAdapter } from './openai-compatible'

const originalFetch = globalThis.fetch

const mockFetch = (status: number, body: unknown = {}): ReturnType<typeof vi.fn> => {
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

const request = {
  baseUrl: 'https://provider.example/v1',
  apiKey: 'test-key',
  model: 'some-model',
  system: 'system message',
  user: 'user message',
  signal: AbortSignal.timeout(1000),
}

const sentRequest = (fetchMock: ReturnType<typeof vi.fn>): [string, RequestInit] =>
  fetchMock.mock.calls[0] as [string, RequestInit]

describe('[openAiCompatibleAdapter]', () => {
  afterEach(() => {
    globalThis.fetch = originalFetch
    vi.restoreAllMocks()
  })

  it('Given a base URL, should post to its chat completions endpoint', async () => {
    const fetchMock = mockFetch(200, { choices: [{ message: { content: '{}' } }] })

    await openAiCompatibleAdapter.complete(request)

    const [url, init] = sentRequest(fetchMock)
    expect(url).toBe('https://provider.example/v1/chat/completions')
    expect(init.method).toBe('POST')
    expect(init.signal).toBe(request.signal)
  })

  it('Given an API key, should send it as a bearer token with a JSON content type', async () => {
    const fetchMock = mockFetch(200, { choices: [{ message: { content: '{}' } }] })

    await openAiCompatibleAdapter.complete(request)

    expect(sentRequest(fetchMock)[1].headers).toEqual({
      'Content-Type': 'application/json',
      Authorization: 'Bearer test-key',
    })
  })

  it('Given a request, should send the model, both messages, JSON mode and temperature 0.6', async () => {
    const fetchMock = mockFetch(200, { choices: [{ message: { content: '{}' } }] })

    await openAiCompatibleAdapter.complete(request)

    expect(JSON.parse(sentRequest(fetchMock)[1].body as string)).toEqual({
      model: 'some-model',
      messages: [
        { role: 'system', content: 'system message' },
        { role: 'user', content: 'user message' },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.6,
    })
  })

  it.each(['gpt-5.4', 'gpt-5.4-mini', 'o4-mini', 'openai/gpt-5.4'])(
    'Given the reasoning model %s, should send low reasoning effort and no temperature',
    async (model) => {
      const fetchMock = mockFetch(200, { choices: [{ message: { content: '{}' } }] })

      await openAiCompatibleAdapter.complete({ ...request, model })

      expect(JSON.parse(sentRequest(fetchMock)[1].body as string)).toEqual({
        model,
        messages: [
          { role: 'system', content: 'system message' },
          { role: 'user', content: 'user message' },
        ],
        response_format: { type: 'json_object' },
        reasoning_effort: 'low',
      })
    },
  )

  it.each(['gpt-4.1', 'gpt-4.1-mini', 'gpt-4o-mini', 'google/gemini-2.5-flash'])(
    'Given the model %s, should keep temperature 0.6 and send no reasoning effort',
    async (model) => {
      const fetchMock = mockFetch(200, { choices: [{ message: { content: '{}' } }] })

      await openAiCompatibleAdapter.complete({ ...request, model })

      const body = JSON.parse(sentRequest(fetchMock)[1].body as string) as Record<string, unknown>
      expect(body['temperature']).toBe(0.6)
      expect(body).not.toHaveProperty('reasoning_effort')
    },
  )

  it('Given a per-call temperature, should send it for a non-reasoning model and ignore it for a reasoning one', async () => {
    const fetchMock = mockFetch(200, { choices: [{ message: { content: '{}' } }] })
    await openAiCompatibleAdapter.complete({ ...request, model: 'gpt-4.1-mini', temperature: 0 })
    const plain = JSON.parse(sentRequest(fetchMock)[1].body as string) as Record<string, unknown>
    expect(plain['temperature']).toBe(0)

    const reasoningMock = mockFetch(200, { choices: [{ message: { content: '{}' } }] })
    await openAiCompatibleAdapter.complete({ ...request, model: 'gpt-5.4-mini', temperature: 0 })
    const reasoning = JSON.parse(sentRequest(reasoningMock)[1].body as string) as Record<string, unknown>
    expect(reasoning).not.toHaveProperty('temperature')
    expect(reasoning['reasoning_effort']).toBe('low')
  })

  it('Given a reasoning completion whose usage counts reasoning inside completion_tokens, should return the total unchanged', async () => {
    mockFetch(200, {
      choices: [{ message: { content: '{}' } }],
      usage: { prompt_tokens: 2000, completion_tokens: 600, total_tokens: 2600, completion_tokens_details: { reasoning_tokens: 430 } },
    })

    const result = await openAiCompatibleAdapter.complete({ ...request, model: 'gpt-5.4' })

    expect(result).toEqual({
      kind: 'completed',
      text: '{}',
      usage: { promptTokens: 2000, completionTokens: 600, totalTokens: 2600 },
    })
  })

  it('Given an HTTP 429, should throw RateLimitedError', async () => {
    mockFetch(429)

    await expect(openAiCompatibleAdapter.complete(request)).rejects.toBeInstanceOf(RateLimitedError)
  })

  it('Given a non-429 failure status, should report the status without reading the body', async () => {
    const json = vi.fn()
    globalThis.fetch = vi.fn(
      async () => ({ ok: false, status: 404, json }) as unknown as Response,
    ) as unknown as typeof fetch

    const result = await openAiCompatibleAdapter.complete(request)

    expect(result).toEqual({ kind: 'failed', status: 404 })
    expect(json).not.toHaveBeenCalled()
  })

  it('Given a completion with usage, should return the content and the token counts', async () => {
    mockFetch(200, {
      choices: [{ message: { content: '{"title":"T","body":"B"}' } }],
      usage: { prompt_tokens: 100, completion_tokens: 40, total_tokens: 140 },
    })

    const result = await openAiCompatibleAdapter.complete(request)

    expect(result).toEqual({
      kind: 'completed',
      text: '{"title":"T","body":"B"}',
      usage: { promptTokens: 100, completionTokens: 40, totalTokens: 140 },
    })
  })

  it('Given a completion without usage or content, should return null for both', async () => {
    mockFetch(200, { choices: [] })

    const result = await openAiCompatibleAdapter.complete(request)

    expect(result).toEqual({ kind: 'completed', text: null, usage: null })
  })

  it('Given partial usage, should fill the missing counts with null', async () => {
    mockFetch(200, {
      choices: [{ message: { content: '{}' } }],
      usage: { prompt_tokens: 12 },
    })

    const result = await openAiCompatibleAdapter.complete(request)

    expect(result).toEqual({
      kind: 'completed',
      text: '{}',
      usage: { promptTokens: 12, completionTokens: null, totalTokens: null },
    })
  })
})
