import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AspectType } from '@tides/astro'
import type { WeeklyHoroscopeDigest } from '@tides/insights'
import { SUPPORTED_LOCALES } from '@tides/translations'
import { ASPECT_NOUN, EXEMPLAR_TAIL, getHoroscope } from './get-horoscope'
import { callAi } from './ai-client'
import { buildCannedHoroscopeFallback } from './canned-horoscope-fallback'
import { HOROSCOPE_LEXICON } from './horoscope-lexicon'
import { firstPresentTerm } from './lexicon-term-match'

const ASPECT_TYPES: readonly AspectType[] = [
  'conjunction',
  'sextile',
  'square',
  'trine',
  'opposition',
]

vi.mock('./ai-client', async (importActual) => {
  const actual = await importActual<typeof import('./ai-client')>()
  return { ...actual, callAi: vi.fn() }
})

const callAiMock = vi.mocked(callAi)

const digest: WeeklyHoroscopeDigest = {
  tier: 'full',
  weekStart: '2026-07-05T00:00:00.000Z',
  weekEnd: '2026-07-12T00:00:00.000Z',
  sunSeason: { sign: 'Cancer' },
  transits: [
    {
      transitPlanet: 'venus',
      natalTarget: { kind: 'planet', key: 'mercury' },
      aspectType: 'square',
      phase: 'applying',
      peaksThisWeek: true,
      exactDate: '2026-07-09T00:00:00.000Z',
      tightness: 0.4,
      house: 3,
      themeToken: 'friction-speech',
    },
  ],
  lunation: null,
  mercuryStation: { phase: 'pre-shadow' },
  cuspUncertainBodies: [],
}

const validOutput = {
  title: 'Venus squares your Mercury',
  body: 'This week transiting Venus comes to square your natal Mercury, and some people feel a friction in the everyday exchange of words. Mercury is settling into its pre-shadow. What is asking to be said this week?',
}

const invalidOutput = {
  title: 'A stormy week',
  body: 'Mars swings into opposition to your Ascendant and everything shifts in Aries.',
}

const missingHeadlineAspectOutput = {
  title: 'Venus meets your Mercury',
  body: 'This week transiting Venus draws close to your natal Mercury, and some people feel a quiet stir in the everyday exchange of words. Mercury settles into its pre-shadow. What is asking to be said this week?',
}

const NAMING_CORRECTION_MARKER = "THE WEEK'S CENTRAL ASPECT WAS NEVER NAMED"
const STRICT_CORRECTION_MARKER = 'named astrology this week does NOT contain'
const ANGLE_CORRECTION_MARKER = 'A CHART ANGLE WAS CALLED BY ITS TECHNICAL NAME'

const originalProvider = process.env['AI_PROVIDER']
const originalKey = process.env['OPENAI_API_KEY']

describe('[getHoroscope]', () => {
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

  it('Given a valid first draft, should return it labelled ai without regenerating', async () => {
    callAiMock.mockResolvedValue(validOutput)

    const result = await getHoroscope({ digest, locale: 'en' })

    expect(result).toEqual({ ...validOutput, source: 'ai' })
    expect(callAiMock).toHaveBeenCalledTimes(1)
  })

  it("Given the provider's API key is missing, should return the canned collective without calling the provider", async () => {
    delete process.env['OPENAI_API_KEY']

    const result = await getHoroscope({ digest, locale: 'en' })

    expect(result).toEqual({
      ...buildCannedHoroscopeFallback({ locale: 'en', digest }),
      source: 'canned',
    })
    expect(callAiMock).not.toHaveBeenCalled()
  })

  it('Given a first invalid then valid draft, should regenerate and return the valid one labelled ai', async () => {
    callAiMock.mockResolvedValueOnce(invalidOutput).mockResolvedValueOnce(validOutput)

    const result = await getHoroscope({ digest, locale: 'en' })

    expect(result).toEqual({ ...validOutput, source: 'ai' })
    expect(callAiMock).toHaveBeenCalledTimes(2)
  })

  it('Given persistently invalid drafts, should fall back to the canned collective horoscope labelled canned', async () => {
    callAiMock.mockResolvedValue(invalidOutput)

    const result = await getHoroscope({ digest, locale: 'en' })

    expect(result).toEqual({
      ...buildCannedHoroscopeFallback({ locale: 'en', digest }),
      source: 'canned',
    })
    expect(callAiMock).toHaveBeenCalledTimes(3)
  })

  it('Given the provider returns null, should fall back to canned without exhausting retries', async () => {
    callAiMock.mockResolvedValue(null)

    const result = await getHoroscope({ digest, locale: 'en' })

    expect(result).toEqual({
      ...buildCannedHoroscopeFallback({ locale: 'en', digest }),
      source: 'canned',
    })
    expect(callAiMock).toHaveBeenCalledTimes(1)
  })

  it('Given only the headline aspect is unnamed, should retry with the naming correction and not the hallucination correction', async () => {
    callAiMock
      .mockResolvedValueOnce(missingHeadlineAspectOutput)
      .mockResolvedValueOnce(validOutput)

    const result = await getHoroscope({ digest, locale: 'en' })

    expect(result).toEqual({ ...validOutput, source: 'ai' })
    const retryMessage = callAiMock.mock.calls[1]?.[1] ?? ''
    expect(retryMessage).toContain(NAMING_CORRECTION_MARKER)
    expect(retryMessage).toContain('"a square"')
    expect(retryMessage).not.toContain(STRICT_CORRECTION_MARKER)
  })

  it('Given a draft printing an angle name on an angle-contact week, should retry with the angle correction naming the life-domain phrase', async () => {
    const angleDigest: WeeklyHoroscopeDigest = {
      ...digest,
      transits: [{ ...digest.transits[0]!, natalTarget: { kind: 'angle', key: 'ic' } }],
    }
    const angleNamedOutput = {
      title: 'A square at the root',
      body: 'This week transiting Venus comes to square your Imum Coeli, and some people feel the ground of home stir. Mercury settles into its pre-shadow. What is asking to be said this week?',
    }
    const validAngleOutput = {
      title: 'A square at the root',
      body: 'This week transiting Venus comes to square the quiet root of you, and some people feel the ground of home stir. Mercury settles into its pre-shadow. What is asking to be said this week?',
    }
    callAiMock
      .mockResolvedValueOnce(angleNamedOutput)
      .mockResolvedValueOnce(validAngleOutput)

    const result = await getHoroscope({ digest: angleDigest, locale: 'en' })

    expect(result).toEqual({ ...validAngleOutput, source: 'ai' })
    const retryMessage = callAiMock.mock.calls[1]?.[1] ?? ''
    expect(retryMessage).toContain(ANGLE_CORRECTION_MARKER)
    expect(retryMessage).toContain('"your home and origins"')
    expect(retryMessage).not.toContain(STRICT_CORRECTION_MARKER)
  })

  it('Given both hallucinated geometry and an unnamed headline aspect, should concatenate both correction blocks', async () => {
    callAiMock.mockResolvedValueOnce(invalidOutput).mockResolvedValueOnce(validOutput)

    await getHoroscope({ digest, locale: 'en' })

    const retryMessage = callAiMock.mock.calls[1]?.[1] ?? ''
    expect(retryMessage).toContain(STRICT_CORRECTION_MARKER)
    expect(retryMessage).toContain(NAMING_CORRECTION_MARKER)
  })
})

const collectAllLexiconTerms = (locale: (typeof SUPPORTED_LOCALES)[number]): string[] => {
  const lexicon = HOROSCOPE_LEXICON[locale]
  return [
    ...Object.values(lexicon.planets).flat(),
    ...Object.values(lexicon.signs).flat(),
    ...Object.values(lexicon.aspects).flat(),
    ...Object.values(lexicon.angles).flat(),
    ...Object.values(lexicon.houses).flat(),
  ]
}

describe('[EXEMPLAR_TAIL] lexicon safety', () => {
  it('Given every aspect-class tail per locale, should contain zero lexicon terms (the exemplar names geometry only in its digest-derived head)', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const allTerms = collectAllLexiconTerms(locale)
      for (const [aspectClass, tail] of Object.entries(EXEMPLAR_TAIL[locale])) {
        const found = firstPresentTerm(tail, allTerms)
        expect(found, `${locale} ${aspectClass} tail leaks lexicon term "${found}"`).toBeNull()
      }
    }
  })
})

describe('[ASPECT_NOUN] lexicon recognition', () => {
  it('Given each aspect noun per locale, should be recognized by the validator lexicon for that same aspect (guards translator-pass desync)', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const aspectTerms = HOROSCOPE_LEXICON[locale].aspects
      for (const aspect of ASPECT_TYPES) {
        const noun = ASPECT_NOUN[locale][aspect]
        const found = firstPresentTerm(noun, aspectTerms[aspect])
        expect(
          found,
          `${locale} ${aspect} noun "${noun}" is not recognized by its lexicon terms`,
        ).not.toBeNull()
      }
    }
  })
})
