import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { callAiSpy, buildSystemMessageSpy } = vi.hoisted(() => ({
  callAiSpy: vi.fn(async () => ({ title: 'T', body: 'B' })),
  buildSystemMessageSpy: vi.fn((..._args: unknown[]) => 'system'),
}))

vi.mock('./ai-client', async () => {
  const actual = await vi.importActual<typeof import('./ai-client')>('./ai-client')
  return { ...actual, callAi: callAiSpy }
})

vi.mock('./build-prompt', () => ({
  buildSystemMessage: buildSystemMessageSpy,
  buildWeeklySystemMessage: () => 'weekly-system',
  buildDailyPrompt: () => 'daily-user',
  buildWeeklyPrompt: () => 'weekly-user',
}))

import { getInsight } from './get-insight'

const originalProvider = process.env['AI_PROVIDER']

beforeEach(() => {
  vi.stubEnv('OPENAI_API_KEY', 'test-key')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[getInsight] cost telemetry', () => {
  beforeEach(() => {
    process.env['AI_PROVIDER'] = 'openai'
    callAiSpy.mockClear()
  })

  afterEach(() => {
    if (originalProvider === undefined) delete process.env['AI_PROVIDER']
    else process.env['AI_PROVIDER'] = originalProvider
  })

  it('Given a daily cadence with a log, should tag the AI call with the daily insight surface', async () => {
    const log = { info: vi.fn(), warn: vi.fn() } as never

    await getInsight(
      {
        cadence: 'daily',
        locale: 'en',
        daily: {
          isoDate: '2026-08-14',
          intensity: 3,
          descriptor: 'calm',
          reflection: 'a quiet day',
          weather: null,
          moonPhase: null,
          themeTokens: null,
        },
      },
      log,
    )

    expect(callAiSpy).toHaveBeenCalledWith(
      'system',
      'daily-user',
      expect.any(AbortSignal),
      { surface: 'insight-daily', log },
    )
  })

  it('Given a weekly cadence with a log, should tag the AI call with the weekly insight surface', async () => {
    const log = { info: vi.fn(), warn: vi.fn() } as never

    await getInsight(
      {
        cadence: 'weekly',
        locale: 'en',
        weekly: {
          isoStart: '2026-08-10',
          isoEnd: '2026-08-16',
          avgIntensity: 3,
          avgValence: 0,
          entryCount: 5,
          themeTokens: null,
        } as never,
      },
      log,
    )

    expect(callAiSpy).toHaveBeenCalledWith(
      'weekly-system',
      'weekly-user',
      expect.any(AbortSignal),
      { surface: 'insight-weekly', log },
    )
  })

  it('Given no log, should still tag the surface without a log handle', async () => {
    await getInsight({
      cadence: 'daily',
      locale: 'en',
      daily: {
        isoDate: '2026-08-14',
        intensity: 3,
        descriptor: 'calm',
        reflection: 'a quiet day',
        weather: null,
        moonPhase: null,
        themeTokens: null,
      },
    })

    expect(callAiSpy).toHaveBeenCalledWith(
      'system',
      'daily-user',
      expect.any(AbortSignal),
      { surface: 'insight-daily' },
    )
  })
})

describe('[getInsight] system message routing', () => {
  beforeEach(() => {
    process.env['AI_PROVIDER'] = 'openai'
    callAiSpy.mockClear()
  })

  afterEach(() => {
    if (originalProvider === undefined) delete process.env['AI_PROVIDER']
    else process.env['AI_PROVIDER'] = originalProvider
  })

  it('Given a daily cadence, should build the daily system message, not the weekly one', async () => {
    await getInsight({
      cadence: 'daily',
      locale: 'en',
      daily: {
        isoDate: '2026-08-14',
        intensity: 3,
        descriptor: 'calm',
        reflection: 'a quiet day',
        weather: null,
        moonPhase: null,
        themeTokens: null,
      },
    })

    expect(callAiSpy).toHaveBeenCalledWith(
      'system',
      expect.any(String),
      expect.any(AbortSignal),
      expect.any(Object),
    )
  })

  it('Given a weekly cadence, should build the weekly system message, not the daily one', async () => {
    await getInsight({
      cadence: 'weekly',
      locale: 'en',
      weekly: {
        isoStart: '2026-08-10',
        isoEnd: '2026-08-16',
        avgIntensity: 3,
        avgValence: 0,
        entryCount: 5,
        themeTokens: null,
      } as never,
    })

    expect(callAiSpy).toHaveBeenCalledWith(
      'weekly-system',
      expect.any(String),
      expect.any(AbortSignal),
      expect.any(Object),
    )
  })
})

describe('[getInsight] stale AI_PROVIDER=ollama fallback', () => {
  const originalProviderEnv = process.env['AI_PROVIDER']

  beforeEach(() => {
    callAiSpy.mockClear()
  })

  afterEach(() => {
    if (originalProviderEnv === undefined) delete process.env['AI_PROVIDER']
    else process.env['AI_PROVIDER'] = originalProviderEnv
  })

  it('Given AI_PROVIDER=ollama left over from an old .env, should return null without calling the provider', async () => {
    process.env['AI_PROVIDER'] = 'ollama'

    const result = await getInsight({
      cadence: 'daily',
      locale: 'en',
      daily: {
        isoDate: '2026-08-14',
        intensity: 3,
        descriptor: 'calm',
        reflection: 'a quiet day',
        weather: null,
        moonPhase: null,
        themeTokens: null,
      },
    })

    expect(result).toBeNull()
    expect(callAiSpy).not.toHaveBeenCalled()
  })

  it("Given the provider's API key is missing, should return null without calling the provider", async () => {
    process.env['AI_PROVIDER'] = 'openai'
    vi.stubEnv('OPENAI_API_KEY', undefined)

    const result = await getInsight({
      cadence: 'daily',
      locale: 'en',
      daily: {
        isoDate: '2026-08-14',
        intensity: 3,
        descriptor: 'calm',
        reflection: 'a quiet day',
        weather: null,
        moonPhase: null,
        themeTokens: null,
      },
    })

    expect(result).toBeNull()
    expect(callAiSpy).not.toHaveBeenCalled()
  })
})
