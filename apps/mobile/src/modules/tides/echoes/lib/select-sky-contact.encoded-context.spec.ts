import { describe, expect, it } from 'vitest'
import { Models } from '@tides/models'
import { selectSkyContact } from './select-sky-contact'

type RawContext = Record<string, unknown>

const ECO_TIERS = ['full', 'half', 'minimal'] as const

const insightItemFromRaw = (raw: RawContext): Models.InsightItem =>
  ({
    id: raw.templateId as string,
    userId: 'u1',
    moodEntryId: null,
    cadence: 'daily',
    source: 'canned',
    locale: 'en',
    title: '',
    body: '',
    contextJson: Models.encodeEcoInsightContext(raw),
    createdAt: new Date().toISOString(),
  }) as Models.InsightItem

/**
 * Field-for-field shape of `contextJson` as written by
 * packages/insights/src/select-active-insights/selectors/transit-aspect-to-natal.ts,
 * including the fields the server encoder still drops (`orb`, `natalHouse`).
 */
const rawTransitAspectContext = (opts: {
  transitPlanet: string
  targetKey: string
  aspectType: string
  phase: 'applying' | 'separating'
  separation: number
  exactInDays?: number | null
  tier?: (typeof ECO_TIERS)[number]
}): RawContext => ({
  templateId: `transit-aspect-${opts.transitPlanet}-${opts.targetKey}-${opts.aspectType}`,
  eventKey: `transit-aspect-${opts.transitPlanet}-${opts.targetKey}-${opts.aspectType}`,
  transitPlanet: opts.transitPlanet,
  natalTarget: { kind: 'planet', key: opts.targetKey },
  aspectType: opts.aspectType,
  phase: opts.phase,
  separation: opts.separation,
  orb: 3,
  exactInDays: opts.exactInDays ?? null,
  natalHouse: null,
  tier: opts.tier ?? 'full',
  windowStart: '2026-03-01T00:00:00.000Z',
  windowEnd: '2026-03-03T00:00:00.000Z',
  exactAt: '2026-03-02T00:00:00.000Z',
})

/**
 * Field-for-field shape of `contextJson` as written by
 * packages/insights/src/select-active-insights/selectors/lunar-event-on-natal.ts.
 */
const rawLunarEventContext = (opts: {
  event: 'new' | 'full'
  target: string
  separation: number
  isEclipse: boolean
  tier?: (typeof ECO_TIERS)[number]
}): RawContext => ({
  templateId: `lunar-event-${opts.event === 'new' ? 'new-moon' : 'full-moon'}-on-natal-${opts.target}`,
  eventKey: `lunar-event-${opts.event === 'new' ? 'new-moon' : 'full-moon'}-on-natal-${opts.target}@2026-03-01`,
  event: opts.event,
  natalTarget: opts.target,
  separation: opts.separation,
  isEclipse: opts.isEclipse,
  tier: opts.tier ?? 'full',
  windowStart: '2026-02-27T00:00:00.000Z',
  windowEnd: '2026-03-03T00:00:00.000Z',
  exactAt: '2026-03-01T00:00:00.000Z',
})

describe('[selectSkyContact] round-trip through the server whitelist', () => {
  it('Given two equal-priority aspects encoded through the real whitelist, should prefer the tighter orb even when the wider one arrives first in the array', () => {
    const wideOrbFirst = insightItemFromRaw(
      rawTransitAspectContext({
        transitPlanet: 'venus',
        targetKey: 'mars',
        aspectType: 'sextile',
        phase: 'applying',
        separation: 2.5,
      }),
    )
    const tightOrbSecond = insightItemFromRaw(
      rawTransitAspectContext({
        transitPlanet: 'mars',
        targetKey: 'venus',
        aspectType: 'sextile',
        phase: 'applying',
        separation: 0.4,
      }),
    )

    const contact = selectSkyContact({
      insights: [wideOrbFirst, tightOrbSecond],
      readingReady: false,
    })

    expect(contact).toMatchObject({ transitPlanet: 'mars' })
  })

  it('Given an aspect peaking within 1.5 days encoded through the real whitelist, should outrank a same-priority aspect further from exact', () => {
    const farFromExact = insightItemFromRaw(
      rawTransitAspectContext({
        transitPlanet: 'venus',
        targetKey: 'mercury',
        aspectType: 'sextile',
        phase: 'applying',
        separation: 1,
        exactInDays: 5,
      }),
    )
    const peaking = insightItemFromRaw(
      rawTransitAspectContext({
        transitPlanet: 'mars',
        targetKey: 'venus',
        aspectType: 'square',
        phase: 'separating',
        separation: 1,
        exactInDays: 1,
      }),
    )

    const contact = selectSkyContact({
      insights: [farFromExact, peaking],
      readingReady: false,
    })

    expect(contact).toMatchObject({ transitPlanet: 'mars' })
  })

  it('Given a historical half-tier aspect, should ignore it in favor of a full-tier contact', () => {
    const halfTier = insightItemFromRaw(
      rawTransitAspectContext({
        transitPlanet: 'venus',
        targetKey: 'mars',
        aspectType: 'sextile',
        phase: 'applying',
        separation: 1,
        tier: 'half',
      }),
    )
    const fullTier = insightItemFromRaw(
      rawTransitAspectContext({
        transitPlanet: 'mars',
        targetKey: 'venus',
        aspectType: 'sextile',
        phase: 'applying',
        separation: 1,
        tier: 'full',
      }),
    )

    const contact = selectSkyContact({
      insights: [halfTier, fullTier],
      readingReady: false,
    })

    expect(contact).toMatchObject({ transitPlanet: 'mars' })
  })

  it('Given an eclipse lunar event on the natal Sun encoded through the real whitelist, should outrank a non-eclipse lunar event', () => {
    const plain = insightItemFromRaw(
      rawLunarEventContext({ event: 'new', target: 'venus', separation: 1, isEclipse: false }),
    )
    const eclipse = insightItemFromRaw(
      rawLunarEventContext({ event: 'full', target: 'sun', separation: 1, isEclipse: true }),
    )

    const contact = selectSkyContact({
      insights: [plain, eclipse],
      readingReady: false,
    })

    expect(contact).toMatchObject({ family: 'lunar-event-on-natal', target: 'sun' })
  })

  it('Given two eclipse lunar events encoded through the real whitelist, should prefer the tighter orb over array order', () => {
    const wideOrbFirst = insightItemFromRaw(
      rawLunarEventContext({ event: 'full', target: 'sun', separation: 2.5, isEclipse: true }),
    )
    const tightOrbSecond = insightItemFromRaw(
      rawLunarEventContext({ event: 'full', target: 'moon', separation: 0.4, isEclipse: true }),
    )

    const contact = selectSkyContact({
      insights: [wideOrbFirst, tightOrbSecond],
      readingReady: false,
    })

    expect(contact).toMatchObject({ family: 'lunar-event-on-natal', target: 'moon' })
  })

  it('Given a raw context carrying orb and natalHouse (as the selector emits them), should encode neither — the client never sees fields the server never whitelists', () => {
    const raw = rawTransitAspectContext({
      transitPlanet: 'mars',
      targetKey: 'venus',
      aspectType: 'square',
      phase: 'applying',
      separation: 1,
    })

    const encoded = Models.encodeEcoInsightContext(raw)

    expect(encoded).not.toHaveProperty('orb')
    expect(encoded).not.toHaveProperty('natalHouse')
  })
})
