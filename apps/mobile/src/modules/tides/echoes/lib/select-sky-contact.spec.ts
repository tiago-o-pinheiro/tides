import { describe, expect, it } from 'vitest'
import { getMoonSign } from '@tides/astro'
import type { Models } from '@tides/models'
import { selectSkyContact } from './select-sky-contact'

const baseItem = (
  templateId: string,
  contextJson: Record<string, unknown>,
): Models.InsightItem =>
  ({
    id: templateId,
    userId: 'u1',
    moodEntryId: null,
    cadence: 'daily',
    source: 'canned',
    locale: 'en',
    title: '',
    body: '',
    contextJson: { templateId, ...contextJson },
    createdAt: new Date().toISOString(),
  }) as Models.InsightItem

const innerPlanet = (planet: string, sign: string, phase: 'early' | 'mid' | 'late' = 'mid') =>
  baseItem(`inner-planet-${planet}-in-${sign}`, { planet, sign, phase })

const mercuryRx = (station: string) => baseItem(`mercury-retrograde-${station}`, { phase: station })

const transitAspect = (opts: {
  transitPlanet: string
  aspectType: string
  natalTarget: { kind: 'planet' | 'angle'; key: string }
  phase: 'applying' | 'separating'
  exactInDays?: number | null
  separation?: number
  tier?: string
}) =>
  baseItem(`transit-aspect-${opts.transitPlanet}-${opts.natalTarget.key}-${opts.aspectType}`, {
    transitPlanet: opts.transitPlanet,
    aspectType: opts.aspectType,
    natalTarget: opts.natalTarget,
    phase: opts.phase,
    exactInDays: opts.exactInDays ?? null,
    separation: opts.separation ?? 1,
    tier: opts.tier ?? 'full',
    exactAt: '2026-03-01T00:00:00.000Z',
  })

const lunarEventOnNatal = (
  event: 'new-moon' | 'full-moon',
  target: string,
  isEclipse = false,
  separation = 1,
) =>
  baseItem(`lunar-event-${event}-on-natal-${target}`, {
    exactAt: '2026-03-01T00:00:00.000Z',
    isEclipse,
    separation,
  })

describe('[selectSkyContact] gating', () => {
  it('Given the weekly reading is ready, should return null even with an eligible candidate', () => {
    const contact = selectSkyContact({
      insights: [innerPlanet('mercury', 'gemini')],
      readingReady: true,
    })
    expect(contact).toBeNull()
  })

  it('Given no eligible family in the array, should fall back to the Moon current-sign floor rather than return null', () => {
    const contact = selectSkyContact({
      insights: [baseItem('current-moon-mood-aries', {})],
      readingReady: false,
      now: new Date('2026-03-01T12:00:00.000Z'),
    })
    expect(contact?.family).toBe('moon-in-sign')
  })

  it('Given no insights and readingReady, should return null rather than fall back to the Moon rung', () => {
    const contact = selectSkyContact({ insights: [], readingReady: true })
    expect(contact).toBeNull()
  })
})

describe('[selectSkyContact] priority, per family', () => {
  it('Given an early-phase inner-planet ingress over a mid-phase one, should prefer the early one (priority 5 > 4)', () => {
    const contact = selectSkyContact({
      insights: [innerPlanet('venus', 'libra', 'mid'), innerPlanet('mercury', 'gemini', 'early')],
      readingReady: false,
    })
    expect(contact).toMatchObject({ family: 'inner-planet-in-sign', planet: 'mercury' })
  })

  it('Given a stationing-rx Mercury over a mid-rx one, should prefer the station (priority 5 > 3)', () => {
    const contact = selectSkyContact({
      insights: [mercuryRx('mid-rx'), mercuryRx('stationing-rx')],
      readingReady: false,
    })
    expect(contact).toMatchObject({ family: 'mercury-retrograde', station: 'stationing-rx' })
  })

  it('Given a luminary transit aspect over an inner-planet ingress, should prefer the aspect (priority 7+ > 4-5)', () => {
    const contact = selectSkyContact({
      insights: [
        innerPlanet('mercury', 'gemini', 'early'),
        transitAspect({
          transitPlanet: 'sun',
          aspectType: 'trine',
          natalTarget: { kind: 'planet', key: 'moon' },
          phase: 'applying',
        }),
      ],
      readingReady: false,
    })
    expect(contact?.family).toBe('transit-aspect-to-natal')
  })

  it('Given an eclipse lunar event on the natal Sun over a plain one, should prefer the eclipse (priority 9 > 8)', () => {
    const contact = selectSkyContact({
      insights: [
        lunarEventOnNatal('new-moon', 'venus', false),
        lunarEventOnNatal('full-moon', 'sun', true),
      ],
      readingReady: false,
    })
    expect(contact).toMatchObject({ family: 'lunar-event-on-natal', target: 'sun' })
  })

  it('Given an eclipse lunar event on the natal Moon over a plain one, should prefer the eclipse (priority 9 > 8), symmetrically with the Sun', () => {
    const contact = selectSkyContact({
      insights: [
        lunarEventOnNatal('new-moon', 'venus', false),
        lunarEventOnNatal('full-moon', 'moon', true),
      ],
      readingReady: false,
    })
    expect(contact).toMatchObject({ family: 'lunar-event-on-natal', target: 'moon' })
  })

  it('Given an aspect within 1.5 days of exact, should score it above a wider one at the same base priority', () => {
    const contact = selectSkyContact({
      insights: [
        transitAspect({
          transitPlanet: 'venus',
          aspectType: 'sextile',
          natalTarget: { kind: 'planet', key: 'mercury' },
          phase: 'applying',
          exactInDays: 5,
        }),
        transitAspect({
          transitPlanet: 'mars',
          aspectType: 'square',
          natalTarget: { kind: 'planet', key: 'venus' },
          phase: 'separating',
          exactInDays: 1,
        }),
      ],
      readingReady: false,
    })
    expect(contact).toMatchObject({ family: 'transit-aspect-to-natal', transitPlanet: 'mars' })
  })
})

describe('[selectSkyContact] tie-break', () => {
  it('Given two aspects at equal priority, should prefer the tighter orb', () => {
    const contact = selectSkyContact({
      insights: [
        transitAspect({
          transitPlanet: 'venus',
          aspectType: 'sextile',
          natalTarget: { kind: 'planet', key: 'mars' },
          phase: 'applying',
          separation: 2.5,
        }),
        transitAspect({
          transitPlanet: 'mars',
          aspectType: 'sextile',
          natalTarget: { kind: 'planet', key: 'venus' },
          phase: 'applying',
          separation: 0.4,
        }),
      ],
      readingReady: false,
    })
    expect(contact).toMatchObject({ transitPlanet: 'mars' })
  })

  it('Given two inner-planet ingresses at equal priority, should prefer the one that arrived first in the array', () => {
    const contact = selectSkyContact({
      insights: [innerPlanet('venus', 'libra', 'mid'), innerPlanet('mars', 'leo', 'mid')],
      readingReady: false,
    })
    expect(contact).toMatchObject({ planet: 'venus' })
  })

  it('Given two eclipse lunar events at equal priority, should prefer the natal Moon target — its orb is inherently tighter, not a manufactured bump', () => {
    const contact = selectSkyContact({
      insights: [
        lunarEventOnNatal('full-moon', 'sun', true, 2.5),
        lunarEventOnNatal('full-moon', 'moon', true, 0.4),
      ],
      readingReady: false,
    })
    expect(contact).toMatchObject({ family: 'lunar-event-on-natal', target: 'moon' })
  })
})

describe('[selectSkyContact] value fields', () => {
  it('Given a transit-aspect item targeting an angle, should carry the angle target through', () => {
    const contact = selectSkyContact({
      insights: [
        transitAspect({
          transitPlanet: 'mars',
          aspectType: 'square',
          natalTarget: { kind: 'angle', key: 'asc' },
          phase: 'applying',
        }),
      ],
      readingReady: false,
    })
    expect(contact).toMatchObject({
      family: 'transit-aspect-to-natal',
      target: { kind: 'angle', key: 'asc' },
    })
  })

  it('Given a non-moon lunar event, should carry the event word and target planet through', () => {
    const contact = selectSkyContact({
      insights: [lunarEventOnNatal('new-moon', 'mercury')],
      readingReady: false,
    })
    expect(contact).toEqual({
      family: 'lunar-event-on-natal',
      event: 'new',
      target: 'mercury',
      exactAt: '2026-03-01T00:00:00.000Z',
    })
  })

  it('Given a lunar event targeting the natal Moon, should surface it rather than discard it', () => {
    const contact = selectSkyContact({
      insights: [lunarEventOnNatal('full-moon', 'moon')],
      readingReady: false,
    })
    expect(contact).toEqual({
      family: 'lunar-event-on-natal',
      event: 'full',
      target: 'moon',
      exactAt: '2026-03-01T00:00:00.000Z',
    })
  })
})

describe('[selectSkyContact] moon-in-sign fallback', () => {
  const FIXED_NOW = new Date('2026-03-01T12:00:00.000Z')

  it('Given no eligible candidate in the pool, should fall back to the Moon current-sign floor', () => {
    const expectedSign = getMoonSign(FIXED_NOW)
    expect(expectedSign).toBeDefined()

    const contact = selectSkyContact({ insights: [], readingReady: false, now: FIXED_NOW })
    expect(contact).toEqual({
      family: 'moon-in-sign',
      sign: (expectedSign as string).toLowerCase(),
      exactAt: null,
    })
  })

  it('Given a candidate that fails to parse into a contact, should still fall back to the Moon rung rather than return null', () => {
    const malformed = baseItem('inner-planet-mercury-in-gemini', { planet: 'mercury', sign: 'not-a-sign' })
    const contact = selectSkyContact({ insights: [malformed], readingReady: false, now: FIXED_NOW })
    expect(contact?.family).toBe('moon-in-sign')
  })

  it('Given a real scored candidate is present, should prefer it over the Moon rung', () => {
    const contact = selectSkyContact({
      insights: [innerPlanet('venus', 'libra', 'mid')],
      readingReady: false,
      now: FIXED_NOW,
    })
    expect(contact).toMatchObject({ family: 'inner-planet-in-sign', planet: 'venus' })
  })
})
