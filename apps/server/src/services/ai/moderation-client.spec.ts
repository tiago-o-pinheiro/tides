import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { REFLECTION_MAX_LENGTH } from '@tides/models'
import { screenSelfHarm } from './moderation-client'

const originalFetch = globalThis.fetch
const originalKey = process.env['OPENAI_API_KEY']

const mockFetch = (body: unknown, ok = true): void => {
  globalThis.fetch = vi.fn(
    async () =>
      ({
        ok,
        json: async () => body,
      }) as unknown as Response,
  )
}

const LONGEST_REFLECTION = 'Hoy fue un día largo y no quise hablar con nadie. '
  .repeat(110)
  .slice(0, REFLECTION_MAX_LENGTH)

const sentInput = (): unknown => {
  const [, init] = (globalThis.fetch as unknown as { mock: { calls: [string, RequestInit][] } }).mock
    .calls[0]!
  return (JSON.parse(init.body as string) as { input: unknown }).input
}

const clean = { categories: { 'self-harm': false } }
const flagged = { categories: { 'self-harm/intent': true } }

describe('[screenSelfHarm]', () => {
  beforeEach(() => {
    process.env['OPENAI_API_KEY'] = 'test-key'
  })

  afterEach(() => {
    globalThis.fetch = originalFetch
    if (originalKey === undefined) delete process.env['OPENAI_API_KEY']
    else process.env['OPENAI_API_KEY'] = originalKey
    vi.restoreAllMocks()
  })

  it('Given no API key, should return null without calling the network', async () => {
    delete process.env['OPENAI_API_KEY']
    const fetchSpy = vi.fn()
    globalThis.fetch = fetchSpy as unknown as typeof fetch

    const result = await screenSelfHarm('anything', AbortSignal.timeout(1000))

    expect(result).toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it("Given AI_PROVIDER points elsewhere, should still screen on OpenAI's moderation endpoint with OPENAI_API_KEY", async () => {
    vi.stubEnv('AI_PROVIDER', 'openrouter')
    vi.stubEnv('OPENROUTER_API_KEY', 'sk-or')
    mockFetch({ results: [{ categories: { 'self-harm': true } }] })

    try {
      const result = await screenSelfHarm('text', AbortSignal.timeout(1000))

      const [url, init] = (globalThis.fetch as unknown as { mock: { calls: [string, RequestInit][] } })
        .mock.calls[0]!
      expect(result).toBe(true)
      expect(url).toBe('https://api.openai.com/v1/moderations')
      expect(init.headers).toEqual({
        'Content-Type': 'application/json',
        Authorization: 'Bearer test-key',
      })
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('Given a self-harm category flagged, should return true', async () => {
    mockFetch({ results: [{ categories: { 'self-harm': true } }] })

    const result = await screenSelfHarm('text', AbortSignal.timeout(1000))

    expect(result).toBe(true)
  })

  it('Given a self-harm/intent category flagged, should return true', async () => {
    mockFetch({ results: [{ categories: { 'self-harm/intent': true } }] })

    const result = await screenSelfHarm('text', AbortSignal.timeout(1000))

    expect(result).toBe(true)
  })

  it('Given no self-harm category flagged, should return false', async () => {
    mockFetch({ results: [{ categories: { harassment: true, 'self-harm': false } }] })

    const result = await screenSelfHarm('text', AbortSignal.timeout(1000))

    expect(result).toBe(false)
  })

  it('Given a non-OK response, should return null rather than a clean verdict', async () => {
    mockFetch({}, false)

    const result = await screenSelfHarm('text', AbortSignal.timeout(1000))

    expect(result).toBeNull()
  })

  it('Given the network throws, should return null rather than a clean verdict', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new Error('network down')
    }) as unknown as typeof fetch

    const result = await screenSelfHarm('text', AbortSignal.timeout(1000))

    expect(result).toBeNull()
  })

  it('Given a timeout abort, should return null and log the timeout event', async () => {
    globalThis.fetch = vi.fn(async () => {
      const err = new Error('The operation timed out')
      err.name = 'TimeoutError'
      throw err
    }) as unknown as typeof fetch
    const warn = vi.fn()
    const log = { warn } as unknown as Parameters<typeof screenSelfHarm>[2]

    const result = await screenSelfHarm('text', AbortSignal.timeout(1000), log)

    expect(result).toBeNull()
    expect(warn).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'ai.moderation.timeout' }),
      expect.any(String),
    )
  })

  it('Given a non-abort failure, should return null and log the generic failure event', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new Error('network down')
    }) as unknown as typeof fetch
    const warn = vi.fn()
    const log = { warn } as unknown as Parameters<typeof screenSelfHarm>[2]

    const result = await screenSelfHarm('text', AbortSignal.timeout(1000), log)

    expect(result).toBeNull()
    expect(warn).toHaveBeenCalledWith(
      expect.objectContaining({ event: 'ai.moderation.failed' }),
      expect.any(String),
    )
  })

  it('Given a reflection a shipped build could send, should screen it as the single string it always sent', async () => {
    mockFetch({ results: [clean] })

    await screenSelfHarm('a quiet afternoon', AbortSignal.timeout(1000))

    expect(sentInput()).toBe('a quiet afternoon')
  })

  it('Given the longest reflection, should screen it whole as several inputs of one request', async () => {
    mockFetch({ results: [clean, clean, clean] })

    const result = await screenSelfHarm(LONGEST_REFLECTION, AbortSignal.timeout(1000))

    const input = sentInput() as string[]
    expect(globalThis.fetch).toHaveBeenCalledTimes(1)
    expect(input.length).toBe(3)
    expect(input.join('')).toBe(LONGEST_REFLECTION)
    expect(result).toBe(false)
  })

  it('Given only the last part of a long reflection is flagged, should return true', async () => {
    mockFetch({ results: [clean, clean, flagged] })

    const result = await screenSelfHarm(LONGEST_REFLECTION, AbortSignal.timeout(1000))

    expect(result).toBe(true)
  })

  it('Given a long reflection answered for only some of its parts, should return null rather than a clean verdict', async () => {
    mockFetch({ results: [clean] })

    const result = await screenSelfHarm(LONGEST_REFLECTION, AbortSignal.timeout(1000))

    expect(result).toBeNull()
  })
})
