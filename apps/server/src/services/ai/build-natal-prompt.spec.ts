import { describe, expect, it } from 'vitest'
import { getNatalAspects, type NatalChart, type NatalPosition, type PlanetKey } from '@tides/astro'
import {
  buildNatalStoryPrompt,
  buildNatalStorySystemMessage,
  buildNatalSummary,
  type NatalStorySummary,
} from './build-natal-prompt'

const pos = (sign: string, degreeInSign: number): NatalPosition => ({
  sign,
  degreeInSign,
  house: 1,
  uncertain: false,
})

const chart = (overrides: Partial<NatalChart> = {}): NatalChart => {
  const positions: Record<PlanetKey, NatalPosition> = {
    sun: pos('Cancer', 15),
    moon: pos('Capricorn', 15),
    mercury: pos('Cancer', 3),
    venus: pos('Leo', 10),
    mars: pos('Taurus', 20),
    jupiter: pos('Gemini', 5),
    saturn: pos('Capricorn', 2),
    uranus: pos('Capricorn', 8),
    neptune: pos('Capricorn', 12),
    pluto: pos('Scorpio', 15),
  }
  return {
    positions,
    angles: { asc: { sign: 'Libra', degreeInSign: 4 }, mc: { sign: 'Cancer', degreeInSign: 3 }, dsc: { sign: 'Aries', degreeInSign: 4 }, ic: { sign: 'Capricorn', degreeInSign: 3 } },
    moonPhase: { phase: 'full', illumination: 1, age: 14, waxing: false },
    housesReliable: true,
    tier: 'full',
    cuspUncertainBodies: [],
    chartIntegrity: 'ok',
    ...overrides,
  }
}

describe('[buildNatalSummary]', () => {
  it('Given a full chart, should reduce to luminaries, rising, dominant element/modality, and standout aspects', () => {
    const summary = buildNatalSummary(chart())

    expect(summary).not.toBeNull()
    expect(summary?.sun.sign).toBe('Cancer')
    expect(summary?.moon.sign).toBe('Capricorn')
    expect(summary?.rising?.sign).toBe('Libra')
    expect(summary?.tier).toBe('full')
    expect(['fire', 'earth', 'air', 'water']).toContain(summary?.dominantElement)
    expect(['cardinal', 'fixed', 'mutable']).toContain(summary?.dominantModality)
  })

  it('Given sun and moon 180 degrees apart, should surface a sun-moon opposition as a standout aspect', () => {
    const summary = buildNatalSummary(chart())

    const sunMoon = summary?.aspects.find(
      (a) =>
        (a.a === 'sun' && a.b === 'moon') || (a.a === 'moon' && a.b === 'sun'),
    )
    expect(sunMoon?.aspectType).toBe('opposition')
    expect(summary?.aspects.length).toBeLessThanOrEqual(3)
  })

  it('reuses the engine ranking and excludes generational outer-to-outer pairs', () => {
    const natal = chart()
    const summary = buildNatalSummary(natal)
    expect(summary?.aspects).toEqual(
      getNatalAspects(natal).slice(0, 3).map(({ a, b, aspectType, orb }) => ({ a, b, aspectType, orb })),
    )
    expect(summary?.aspects.some((aspect) =>
      ['uranus', 'neptune', 'pluto'].includes(aspect.a) &&
      ['uranus', 'neptune', 'pluto'].includes(aspect.b),
    )).toBe(false)
  })

  it('Given a partial-integrity chart, should return null (no confident story over placeholders)', () => {
    expect(buildNatalSummary(chart({ chartIntegrity: 'partial' }))).toBeNull()
  })

  it('Given no reliable houses, should reject the chart', () => {
    expect(buildNatalSummary(chart({ housesReliable: false, tier: 'half' }))).toBeNull()
  })

  it('Given a cusp-uncertain moon, should reject the chart', () => {
    expect(buildNatalSummary(chart({ cuspUncertainBodies: ['moon'] }))).toBeNull()
  })
})

describe('[buildNatalStorySystemMessage]', () => {
  it('Given the English full tier, should match the reference register', () => {
    expect(buildNatalStorySystemMessage('en', 'full')).toMatchSnapshot()
  })

  it('Given English, should put plain language after the shared image examples without changing other locales', () => {
    const english = buildNatalStorySystemMessage('en', 'full')

    expect(english).toContain('ENGLISH CLARITY RULE — this takes priority')
    expect(english.indexOf('ENGLISH CLARITY RULE')).toBeGreaterThan(
      english.indexOf('one plain image from the natural world'),
    )
    expect(english).toContain('Keep the invitation and the chart limits above')
    expect(buildNatalStorySystemMessage('es', 'full')).not.toContain('ENGLISH CLARITY RULE')
    expect(buildNatalStorySystemMessage('pt-br', 'full')).not.toContain('ENGLISH CLARITY RULE')
  })
})

describe('[buildNatalStoryPrompt]', () => {
  const summary: NatalStorySummary = {
    tier: 'full',
    sun: { sign: 'Cancer' },
    moon: { sign: 'Capricorn' },
    rising: { sign: 'Libra' },
    dominantElement: 'water',
    dominantModality: 'cardinal',
    aspects: [{ a: 'sun', b: 'moon', aspectType: 'opposition', orb: 0.2 }],
  }

  it('Given a full summary, should name the three lights and the standout aspect', () => {
    const prompt = buildNatalStoryPrompt(summary)
    expect(prompt).toContain('Cancer')
    expect(prompt).toContain('Capricorn')
    expect(prompt).toContain('Libra')
    expect(prompt).toContain('Sun')
    expect(prompt).toContain('Moon')
  })

  it('Given a historical lower tier, should reject prompt generation', () => {
    expect(() => buildNatalStorySystemMessage('en', 'half')).toThrow(
      'Only the full astrology tier',
    )
  })
})
