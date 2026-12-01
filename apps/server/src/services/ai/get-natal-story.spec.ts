import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { NatalStorySummary } from './build-natal-prompt'
import { getNatalStory } from './get-natal-story'
import { callAi } from './ai-client'

vi.mock('./ai-client', async (importActual) => {
  const actual = await importActual<typeof import('./ai-client')>()
  return { ...actual, callAi: vi.fn() }
})

const callAiMock = vi.mocked(callAi)

const summary: NatalStorySummary = {
  tier: 'full',
  sun: { sign: 'Cancer' },
  moon: { sign: 'Capricorn' },
  rising: { sign: 'Libra' },
  dominantElement: 'water',
  dominantModality: 'cardinal',
  aspects: [{ a: 'sun', b: 'moon', aspectType: 'opposition', orb: 0.2 }],
}

const validOutput = {
  title: 'The tide and the mountain',
  body: 'The Sun in Cancer gives you a self that returns to what it tends. The Moon in Capricorn holds its own weather. With Libra rising you tend to arrive weighing the room.',
}

const invalidOutput = {
  title: 'A fiery arrival',
  body: 'There is Aries here, and your Mars pushes forward.',
}

const originalProvider = process.env['AI_PROVIDER']
const originalKey = process.env['OPENAI_API_KEY']

describe('[getNatalStory]', () => {
  beforeEach(() => {
    process.env['AI_PROVIDER'] = 'openai'
    process.env['OPENAI_API_KEY'] = 'test-key'
    callAiMock.mockReset()
  })

  afterEach(() => {
    if (originalProvider === undefined) delete process.env['AI_PROVIDER']
    else process.env['AI_PROVIDER'] = originalProvider
    if (originalKey === undefined) delete process.env['OPENAI_API_KEY']
    else process.env['OPENAI_API_KEY'] = originalKey
    vi.restoreAllMocks()
  })

  it('Given a valid first draft, should return it without regenerating', async () => {
    callAiMock.mockResolvedValue(validOutput)

    const result = await getNatalStory({ summary, locale: 'en' })

    expect(result).toEqual(validOutput)
    expect(callAiMock).toHaveBeenCalledTimes(1)
  })

  it("Given the provider's API key is missing, should return null without calling the provider", async () => {
    delete process.env['OPENAI_API_KEY']

    const result = await getNatalStory({ summary, locale: 'en' })

    expect(result).toBeNull()
    expect(callAiMock).not.toHaveBeenCalled()
  })

  it('Given a first invalid then valid draft, should regenerate and return the valid one', async () => {
    callAiMock.mockResolvedValueOnce(invalidOutput).mockResolvedValueOnce(validOutput)

    const result = await getNatalStory({ summary, locale: 'en' })

    expect(result).toEqual(validOutput)
    expect(callAiMock).toHaveBeenCalledTimes(2)
  })

  it('Given persistently invalid drafts, should fall back to canned (null) after exhausting retries', async () => {
    callAiMock.mockResolvedValue(invalidOutput)

    const result = await getNatalStory({ summary, locale: 'en' })

    expect(result).toBeNull()
    expect(callAiMock).toHaveBeenCalledTimes(3)
  })

  it('Given the provider returns null, should fall back to canned (null) without retrying', async () => {
    callAiMock.mockResolvedValue(null)

    const result = await getNatalStory({ summary, locale: 'en' })

    expect(result).toBeNull()
    expect(callAiMock).toHaveBeenCalledTimes(1)
  })
})
