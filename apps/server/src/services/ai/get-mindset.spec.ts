import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { callAiSpy } = vi.hoisted(() => ({
  callAiSpy: vi.fn(async () => ({ title: 'T', body: 'B' })),
}))

vi.mock('./ai-client', async () => {
  const actual = await vi.importActual<typeof import('./ai-client')>('./ai-client')
  return { ...actual, callAi: callAiSpy }
})

vi.mock('./build-mindset-prompt', () => ({
  buildMindsetSystemMessage: () => 'system',
  buildMindsetPrompt: () => 'mindset-user',
}))

vi.mock('./reading/build-reading-mindset-prompt', () => ({
  buildReadingMindsetSystemMessage: () => 'reading-system',
  buildReadingMindsetPrompt: (_input: unknown, extras: { recentTitles: string[] }) =>
    `reading-user ${extras.recentTitles.join(',')}`,
}))

import { getMindset } from './get-mindset'

const originalProvider = process.env['AI_PROVIDER']

beforeEach(() => {
  vi.stubEnv('OPENAI_API_KEY', 'test-key')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

const MINDSET_INPUT = {
  locale: 'en' as const,
  timeOfDay: 'morning' as const,
  moodWord: 'calm',
  moodIntensity: 3 as const,
  lifeArea: null,
  signTheme: null,
  signTexture: null,
  phaseTone: null,
  weather: null,
}

describe('[getMindset] cost telemetry', () => {
  beforeEach(() => {
    process.env['AI_PROVIDER'] = 'openai'
    callAiSpy.mockClear()
  })

  afterEach(() => {
    if (originalProvider === undefined) delete process.env['AI_PROVIDER']
    else process.env['AI_PROVIDER'] = originalProvider
  })

  it('Given a log, should tag the AI call with the mindset surface', async () => {
    const log = { info: vi.fn(), warn: vi.fn() } as never

    await getMindset(MINDSET_INPUT, log)

    expect(callAiSpy).toHaveBeenCalledWith(
      'system',
      'mindset-user',
      expect.any(AbortSignal),
      { surface: 'mindset', log },
    )
  })

  it('Given no log, should still tag the surface without a log handle', async () => {
    await getMindset(MINDSET_INPUT)

    expect(callAiSpy).toHaveBeenCalledWith(
      'system',
      'mindset-user',
      expect.any(AbortSignal),
      { surface: 'mindset' },
    )
  })
})

describe('[getMindset] stale AI_PROVIDER=ollama fallback', () => {
  beforeEach(() => {
    callAiSpy.mockClear()
  })

  afterEach(() => {
    if (originalProvider === undefined) delete process.env['AI_PROVIDER']
    else process.env['AI_PROVIDER'] = originalProvider
  })

  it('Given AI_PROVIDER=ollama left over from an old .env, should return null without calling the provider', async () => {
    process.env['AI_PROVIDER'] = 'ollama'

    const result = await getMindset(MINDSET_INPUT)

    expect(result).toBeNull()
    expect(callAiSpy).not.toHaveBeenCalled()
  })
})

describe('[getMindset] daily reading prompt', () => {
  beforeEach(() => {
    process.env['AI_PROVIDER'] = 'openai'
    callAiSpy.mockClear()
  })

  afterEach(() => {
    if (originalProvider === undefined) delete process.env['AI_PROVIDER']
    else process.env['AI_PROVIDER'] = originalProvider
  })

  it('Given reading extras, should send the new system and user messages on the same surface', async () => {
    await getMindset({ ...MINDSET_INPUT, reading: { recentTitles: ['Casi medianoche'] } })

    expect(callAiSpy).toHaveBeenCalledWith('reading-system', 'reading-user Casi medianoche', expect.any(AbortSignal), {
      surface: 'mindset',
    })
  })

  it('Given no reading extras, should send the shipped messages', async () => {
    await getMindset(MINDSET_INPUT)

    expect(callAiSpy).toHaveBeenCalledWith('system', 'mindset-user', expect.any(AbortSignal), { surface: 'mindset' })
  })
})
