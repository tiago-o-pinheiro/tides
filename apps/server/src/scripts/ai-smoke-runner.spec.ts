import { afterEach, describe, expect, it, vi } from 'vitest'
import type { AiSettings } from '../services/ai/config'
import {
  formatAiSmokeResult,
  runAiSmoke,
  SMOKE_SYSTEM_MESSAGE,
  SMOKE_USER_MESSAGE,
} from './ai-smoke-runner'

const originalFetch = globalThis.fetch

const SETTINGS: AiSettings = {
  provider: 'openai',
  baseUrl: 'https://api.openai.com/v1',
  apiKey: 'test-key',
  models: { light: 'light-model', standard: 'standard-model', deep: 'deep-model', reading: 'reading-model', reply: 'reply-model', verify: 'verify-model' },
  timeoutMs: 8000,
  moderationApiKey: 'test-key',
}

const reply = (content: string, status = 200): Response =>
  ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => ({
      choices: [{ message: { content } }],
      usage: { prompt_tokens: 30, completion_tokens: 12, total_tokens: 42 },
    }),
  }) as unknown as Response

const OK_REPLY = '{"title":"ok","body":"The line is clear."}'

const stubFetch = (...responses: Array<Response | Error>): ReturnType<typeof vi.fn> => {
  const fetchMock = vi.fn()
  for (const response of responses) {
    if (response instanceof Error) fetchMock.mockRejectedValueOnce(response)
    else fetchMock.mockResolvedValueOnce(response)
  }
  globalThis.fetch = fetchMock as unknown as typeof fetch
  return fetchMock
}

const tickingClock = (): (() => number) => {
  let tick = 0
  return () => (tick += 250)
}

describe('[runAiSmoke]', () => {
  afterEach(() => {
    globalThis.fetch = originalFetch
    vi.restoreAllMocks()
  })

  it('Given a configured provider, should call each effort on its own model with the synthetic prompt only', async () => {
    const fetchMock = stubFetch(reply(OK_REPLY), reply(OK_REPLY), reply(OK_REPLY), reply(OK_REPLY), reply(OK_REPLY), reply(OK_REPLY))

    const results = await runAiSmoke(SETTINGS, tickingClock())

    const bodies = fetchMock.mock.calls.map(
      ([, init]) => JSON.parse((init as RequestInit).body as string) as { model: string; messages: unknown },
    )
    expect(bodies.map((body) => body.model)).toEqual(['light-model', 'standard-model', 'deep-model', 'reading-model', 'reply-model', 'verify-model'])
    for (const body of bodies) {
      expect(body.messages).toEqual([
        { role: 'system', content: SMOKE_SYSTEM_MESSAGE },
        { role: 'user', content: SMOKE_USER_MESSAGE },
      ])
    }
    expect(results.map((result) => [result.effort, result.ok, result.latencyMs])).toEqual([
      ['light', true, 250],
      ['standard', true, 250],
      ['deep', true, 250],
      ['reading', true, 250],
      ['reply', true, 250],
      ['verify', true, 250],
    ])
    expect(results[0]?.usage).toEqual({ promptTokens: 30, completionTokens: 12, totalTokens: 42 })
  })

  it('Given a fenced reply, should still count it as parsed', async () => {
    stubFetch(reply('```json\n' + OK_REPLY + '\n```'), reply(OK_REPLY), reply(OK_REPLY), reply(OK_REPLY), reply(OK_REPLY), reply(OK_REPLY))

    const [light] = await runAiSmoke(SETTINGS, tickingClock())

    expect(light?.ok).toBe(true)
  })

  it('Given one effort is rejected or unparseable, should fail only that effort and say why', async () => {
    stubFetch(reply(OK_REPLY), reply('', 400), reply('not json'), reply(OK_REPLY), reply(OK_REPLY), reply(OK_REPLY))

    const results = await runAiSmoke(SETTINGS, tickingClock())

    expect(results.map((result) => [result.effort, result.ok, result.detail])).toEqual([
      ['light', true, 'parsed'],
      ['standard', false, 'HTTP 400'],
      ['deep', false, 'reply did not parse as {title, body}'],
      ['reading', true, 'parsed'],
      ['reply', true, 'parsed'],
      ['verify', true, 'parsed'],
    ])
  })

  it('Given a 429 or a network error, should report it as a failure rather than throw', async () => {
    stubFetch(reply('', 429), new TypeError('fetch failed'), reply(OK_REPLY), reply(OK_REPLY), reply(OK_REPLY), reply(OK_REPLY))

    const results = await runAiSmoke(SETTINGS, tickingClock())

    expect(results.map((result) => [result.ok, result.detail])).toEqual([
      [false, 'RateLimitedError: AI provider responded with HTTP 429'],
      [false, 'TypeError: fetch failed'],
      [true, 'parsed'],
      [true, 'parsed'],
      [true, 'parsed'],
      [true, 'parsed'],
    ])
  })

  it('Given AI is not configured, should fail every effort without fetching', async () => {
    const fetchMock = stubFetch()

    const results = await runAiSmoke({ ...SETTINGS, apiKey: null })

    expect(fetchMock).not.toHaveBeenCalled()
    expect(results.every((result) => !result.ok && result.detail === 'AI is not configured')).toBe(true)
  })
})

describe('[formatAiSmokeResult]', () => {
  it('Given a passing result, should show effort, provider, model, latency, tokens and ok', () => {
    const line = formatAiSmokeResult('openai', {
      effort: 'light',
      model: 'gpt-4o-mini',
      ok: true,
      latencyMs: 812,
      usage: { promptTokens: 30, completionTokens: 12, totalTokens: 42 },
      detail: 'parsed',
    })

    expect(line.split(/\s+/)).toEqual(['light', 'openai', 'gpt-4o-mini', '812ms', 'tokens=30/12/42', 'ok', 'parsed'])
  })

  it('Given a failed result with nothing measured, should show placeholders and FAIL', () => {
    const line = formatAiSmokeResult(null, {
      effort: 'deep',
      model: null,
      ok: false,
      latencyMs: null,
      usage: null,
      detail: 'AI is not configured',
    })

    expect(line.split(/\s{2,}/).map((cell) => cell.trim())).toEqual([
      'deep',
      'none',
      'none',
      '-',
      'tokens=-',
      'FAIL',
      'AI is not configured',
    ])
  })
})
