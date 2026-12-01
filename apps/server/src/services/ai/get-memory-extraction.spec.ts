import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { callAiRawSpy, parseMemoryOnlyBodySpy } = vi.hoisted(() => ({
  callAiRawSpy: vi.fn(async (): Promise<string | null> => 'raw-ai-text'),
  parseMemoryOnlyBodySpy: vi.fn(() => ({
    keywords: ['sleep'],
    moodSignal: null,
    themes: [],
    openThread: null,
  })),
}))

vi.mock('./ai-client', async () => {
  const actual = await vi.importActual<typeof import('./ai-client')>('./ai-client')
  return { ...actual, callAiRaw: callAiRawSpy }
})

vi.mock('./parse-ai-json', () => ({ parseMemoryOnlyBody: parseMemoryOnlyBodySpy }))

vi.mock('./build-extraction-prompt', () => ({
  buildExtractionSystemMessage: () => 'extraction-system',
  buildExtractionPrompt: () => 'extraction-user',
}))

import { RateLimitedError } from './errors'
import { getMemoryExtraction } from './get-memory-extraction'

const originalProvider = process.env['AI_PROVIDER']

beforeEach(() => {
  vi.stubEnv('OPENAI_API_KEY', 'test-key')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

const INPUT = { descriptor: 'restless', intensity: 3, reflection: 'lost my job today', writtenIn: 'en' as const }

describe('[getMemoryExtraction]', () => {
  beforeEach(() => {
    process.env['AI_PROVIDER'] = 'openai'
    callAiRawSpy.mockClear()
    parseMemoryOnlyBodySpy.mockClear()
    callAiRawSpy.mockResolvedValue('raw-ai-text')
    parseMemoryOnlyBodySpy.mockReturnValue({
      keywords: ['sleep'],
      moodSignal: null,
      themes: [],
      openThread: null,
    })
  })

  afterEach(() => {
    if (originalProvider === undefined) delete process.env['AI_PROVIDER']
    else process.env['AI_PROVIDER'] = originalProvider
  })

  it('keeps dream text out of provider-failure telemetry', async () => {
    const text = 'a private dream that must never enter telemetry'
    callAiRawSpy.mockRejectedValueOnce(new Error(text))
    const warn = vi.fn()
    expect(await getMemoryExtraction({ kind: 'dream', text, descriptor: 'quiet', writtenIn: 'en', entryLabels: { knownNames: [] } }, { warn, info: vi.fn() } as never, 'memory-dream')).toBeNull()
    expect(warn).toHaveBeenCalledOnce()
    expect(JSON.stringify(warn.mock.calls)).not.toContain(text)
    expect(warn.mock.calls[0]![0]).toMatchObject({ event: 'dream.memory.provider_failed', surface: 'memory-dream' })
  })

  it('Given the memory-daily surface, should tag the AI call with it so its spend is visible on its own', async () => {
    const log = { info: vi.fn(), warn: vi.fn() } as never

    await getMemoryExtraction(INPUT, log, 'memory-daily')

    expect(callAiRawSpy).toHaveBeenCalledWith(
      'extraction-system',
      'extraction-user',
      expect.any(AbortSignal),
      { surface: 'memory-daily', log },
    )
  })

  it('Given a log, should tag the AI call with the memory-backfill surface by default (E1/E2)', async () => {
    const log = { info: vi.fn(), warn: vi.fn() } as never

    await getMemoryExtraction(INPUT, log)

    expect(callAiRawSpy).toHaveBeenCalledWith(
      'extraction-system',
      'extraction-user',
      expect.any(AbortSignal),
      { surface: 'memory-backfill', log },
    )
  })

  it('Given no log, should still tag the surface without a log handle', async () => {
    await getMemoryExtraction(INPUT)

    expect(callAiRawSpy).toHaveBeenCalledWith(
      'extraction-system',
      'extraction-user',
      expect.any(AbortSignal),
      { surface: 'memory-backfill' },
    )
  })

  it('Given a configured provider, should parse the raw text via parseMemoryOnlyBody', async () => {
    const result = await getMemoryExtraction(INPUT)

    expect(parseMemoryOnlyBodySpy).toHaveBeenCalledWith('raw-ai-text')
    expect(result).toEqual({ keywords: ['sleep'], moodSignal: null, themes: [], openThread: null })
  })

  it('Given AI_PROVIDER=ollama left over from an old .env, should return null without calling the provider', async () => {
    process.env['AI_PROVIDER'] = 'ollama'

    const result = await getMemoryExtraction(INPUT)

    expect(result).toBeNull()
    expect(callAiRawSpy).not.toHaveBeenCalled()
  })

  it('Given the raw call returns null text, should return null without parsing', async () => {
    callAiRawSpy.mockResolvedValue(null)

    const result = await getMemoryExtraction(INPUT)

    expect(result).toBeNull()
    expect(parseMemoryOnlyBodySpy).not.toHaveBeenCalled()
  })

  it('Given a RateLimitedError, should rethrow it (E3)', async () => {
    callAiRawSpy.mockRejectedValue(new RateLimitedError())

    await expect(getMemoryExtraction(INPUT)).rejects.toBeInstanceOf(RateLimitedError)
  })

  it('Given any other error, should return null and warn, never throw (E3)', async () => {
    const log = { info: vi.fn(), warn: vi.fn() } as never
    callAiRawSpy.mockRejectedValue(new Error('boom'))

    const result = await getMemoryExtraction(INPUT, log)

    expect(result).toBeNull()
    expect((log as { warn: ReturnType<typeof vi.fn> }).warn).toHaveBeenCalled()
  })

  it('Given the raw call fails, should never retry (E4)', async () => {
    callAiRawSpy.mockRejectedValue(new Error('boom'))

    await getMemoryExtraction(INPUT)

    expect(callAiRawSpy).toHaveBeenCalledTimes(1)
  })
})
