import { describe, expect, it } from 'vitest'
import type { Models } from '@tides/models'
import { candidatesOf } from './select-sky-contact'
import { listPriorityOf, selectSkyPlate, SKY_PLATE_MAX_ROWS, timeToExactOf } from './select-sky-plate'

const TIME_ZONE = 'UTC'
const NOW = new Date('2026-03-10T15:00:00.000Z')
const DAY_START = new Date('2026-03-10T00:00:00.000Z').getTime()

const plate = (insights: readonly Models.InsightItem[]) =>
  selectSkyPlate({ insights, now: NOW, timeZone: TIME_ZONE })

const baseItem = (
  id: string,
  templateId: string,
  contextJson: Record<string, unknown>,
): Models.InsightItem =>
  ({
    id,
    userId: 'u1',
    moodEntryId: null,
    cadence: 'daily',
    source: 'canned',
    locale: 'en',
    title: `${id}-title`,
    body: `${id}-body`,
    contextJson: { templateId, ...contextJson },
    createdAt: NOW.toISOString(),
  }) as Models.InsightItem

const passage = (planet: string, sign: string, ingressDaysAgo: number) =>
  baseItem(`passage-${planet}`, `inner-planet-${planet}-in-${sign}`, {
    planet,
    sign,
    phase: 'mid',
    windowStart: new Date(DAY_START - ingressDaysAgo * 86_400_000).toISOString(),
  })

const station = (phase: string) =>
  baseItem(`rx-${phase}`, `mercury-retrograde-${phase}`, { phase })

const aspect = (opts: {
  id: string
  transitPlanet: string
  targetKey: string
  targetKind?: 'planet' | 'angle'
  aspectType?: string
  exactInDays?: number | null
  exactAt?: string | null
  separation?: number
}) =>
  baseItem(opts.id, `transit-aspect-${opts.transitPlanet}-${opts.targetKey}-${opts.aspectType ?? 'trine'}`, {
    transitPlanet: opts.transitPlanet,
    aspectType: opts.aspectType ?? 'trine',
    natalTarget: { kind: opts.targetKind ?? 'planet', key: opts.targetKey },
    phase: 'applying',
    exactInDays: opts.exactInDays === undefined ? 4 : opts.exactInDays,
    separation: opts.separation ?? 2,
    tier: 'full',
    exactAt: opts.exactAt === undefined ? '2026-03-14T00:00:00.000Z' : opts.exactAt,
  })

const lunation = (event: 'new-moon' | 'full-moon', target: string, isEclipse = false) =>
  baseItem(`lunation-${event}-${target}`, `lunar-event-${event}-on-natal-${target}`, {
    exactAt: '2026-03-11T00:00:00.000Z',
    isEclipse,
    separation: 0.5,
  })

const candidateFor = (item: Models.InsightItem) => candidatesOf([item])[0]!

describe('[selectSkyPlate] silence', () => {
  it('Given nothing qualifying, should return no rows — the plate has no floor', () => {
    expect(plate([])).toEqual([])
  })

  it('Given only non-sky insights, should return no rows', () => {
    expect(plate([baseItem('p1', 'pattern-rain', {})])).toEqual([])
  })

  it('should never resolve the Moon-in-sign floor as a row', () => {
    expect(plate([]).some((row) => row.contact.family === 'moon-in-sign')).toBe(false)
  })
})

describe('[listPriorityOf] the one ladder', () => {
  it('should score an eclipse on a luminary above a plain lunation', () => {
    expect(listPriorityOf(candidateFor(lunation('full-moon', 'sun', true)), DAY_START)).toBe(9)
    expect(listPriorityOf(candidateFor(lunation('full-moon', 'venus')), DAY_START)).toBe(8)
  })

  it('should lift a Mercury station to 8, above the aspect family floor', () => {
    expect(listPriorityOf(candidateFor(station('stationing-rx')), DAY_START)).toBe(8)
    expect(listPriorityOf(candidateFor(station('stationing-direct')), DAY_START)).toBe(8)
    expect(listPriorityOf(candidateFor(station('mid-rx')), DAY_START)).toBe(5)
    expect(listPriorityOf(candidateFor(station('pre-shadow')), DAY_START)).toBe(4)
    expect(listPriorityOf(candidateFor(station('post-shadow')), DAY_START)).toBe(4)
  })

  it('should demote the transiting Moon by two — the Moon times the day, it does not lead it', () => {
    const moonAspect = aspect({ id: 'm', transitPlanet: 'moon', targetKey: 'sun', exactInDays: 0.1 })
    const venusAspect = aspect({ id: 'v', transitPlanet: 'venus', targetKey: 'sun', exactInDays: 0.1 })

    expect(listPriorityOf(candidateFor(moonAspect), DAY_START)).toBe(
      listPriorityOf(candidateFor(venusAspect), DAY_START) - 2,
    )
  })

  it('should score a fresh ingress at 7 and a standing occupancy at 3', () => {
    expect(listPriorityOf(candidateFor(passage('venus', 'pisces', 2)), DAY_START)).toBe(7)
    expect(listPriorityOf(candidateFor(passage('mars', 'aries', 21)), DAY_START)).toBe(3)
  })

  it('should treat a missing windowStart as a standing occupancy, never as fresh', () => {
    const noWindow = baseItem('passage-mercury', 'inner-planet-mercury-in-gemini', {
      planet: 'mercury',
      sign: 'gemini',
      phase: 'early',
    })
    expect(listPriorityOf(candidateFor(noWindow), DAY_START)).toBe(3)
  })
})

describe('[timeToExactOf]', () => {
  it('should read exactInDays when the wire carries it', () => {
    expect(timeToExactOf(candidateFor(aspect({ id: 'a', transitPlanet: 'mars', targetKey: 'sun', exactInDays: -2.5 })), DAY_START)).toBe(2.5)
  })

  it('should fall back to exactAt measured from the civil day start', () => {
    expect(timeToExactOf(candidateFor(lunation('new-moon', 'venus')), DAY_START)).toBe(1)
  })

  it('should be positive infinity when neither is on the wire', () => {
    expect(timeToExactOf(candidateFor(station('mid-rx')), DAY_START)).toBe(Number.POSITIVE_INFINITY)
  })
})

describe('[selectSkyPlate] the busy day the verdict works through', () => {
  it('should lead with the angular Sun transit, then the lunation, then the Moon trigger', () => {
    const rows = plate([
      station('mid-rx'),
      passage('mercury', 'pisces', 3),
      aspect({ id: 'moon-mars', transitPlanet: 'moon', targetKey: 'mars', exactInDays: 0.08 }),
      lunation('full-moon', 'venus'),
      aspect({
        id: 'sun-mc',
        transitPlanet: 'sun',
        targetKey: 'mc',
        targetKind: 'angle',
        aspectType: 'square',
        exactInDays: 1,
      }),
    ])

    expect(rows.map((row) => row.key)).toEqual([
      'sun-mc',
      'lunation-full-moon-venus',
      'moon-mars',
      'passage-mercury',
      'rx-mid-rx',
    ])
  })

  it('Given a quiet day, should say the one thing that changed', () => {
    const rows = plate([
      passage('mercury', 'pisces', 21),
      passage('venus', 'capricorn', 2),
      passage('mars', 'aries', 40),
    ])

    expect(rows.map((row) => row.key)).toEqual(['passage-venus'])
    expect(rows[0]?.detail).toEqual({
      title: 'passage-venus-title',
      body: 'passage-venus-body',
    })
  })
})

describe('[selectSkyPlate] the cap and the pins', () => {
  it('Given eleven dated contacts across several planets, should keep at most ten', () => {
    const rows = plate([
      aspect({ id: 't1', transitPlanet: 'sun', targetKey: 'mc', targetKind: 'angle', exactInDays: 0.1 }),
      aspect({ id: 't2', transitPlanet: 'sun', targetKey: 'venus', exactInDays: 0.2 }),
      aspect({ id: 't3', transitPlanet: 'sun', targetKey: 'mars', exactInDays: 0.3 }),
      aspect({ id: 't4', transitPlanet: 'mars', targetKey: 'venus', exactInDays: 0.4 }),
      aspect({ id: 't5', transitPlanet: 'mars', targetKey: 'mercury', exactInDays: 0.5 }),
      aspect({ id: 't6', transitPlanet: 'mars', targetKey: 'sun', exactInDays: 0.6 }),
      aspect({ id: 't7', transitPlanet: 'venus', targetKey: 'mars', exactInDays: 0.7 }),
      aspect({ id: 't8', transitPlanet: 'venus', targetKey: 'sun', exactInDays: 0.8 }),
      aspect({ id: 't9', transitPlanet: 'venus', targetKey: 'mercury', exactInDays: 0.9 }),
      aspect({ id: 't10', transitPlanet: 'mercury', targetKey: 'moon', exactInDays: 1 }),
      aspect({ id: 't11', transitPlanet: 'mercury', targetKey: 'mars', exactInDays: 6 }),
    ])

    expect(rows).toHaveLength(SKY_PLATE_MAX_ROWS)
    expect(rows.map((row) => row.key)).not.toContain('t11')
  })

  it('should hold a row for an active station against three peaking aspects', () => {
    const rows = plate([
      station('stationing-rx'),
      aspect({ id: 'a1', transitPlanet: 'sun', targetKey: 'mc', targetKind: 'angle', exactInDays: 0.2 }),
      aspect({ id: 'a2', transitPlanet: 'saturn', targetKey: 'sun', exactInDays: 0.3 }),
      aspect({ id: 'a3', transitPlanet: 'mars', targetKey: 'moon', exactInDays: 0.4 }),
    ])

    expect(rows.map((row) => row.key)).toContain('rx-stationing-rx')
    expect(rows).toHaveLength(4)
  })

  it('should hold a row for a lunation against three peaking aspects', () => {
    const rows = plate([
      lunation('new-moon', 'mercury'),
      aspect({ id: 'a1', transitPlanet: 'sun', targetKey: 'mc', targetKind: 'angle', exactInDays: 0.2 }),
      aspect({ id: 'a2', transitPlanet: 'saturn', targetKey: 'sun', exactInDays: 0.3 }),
      aspect({ id: 'a3', transitPlanet: 'mars', targetKey: 'moon', exactInDays: 0.4 }),
    ])

    expect(rows.map((row) => row.key)).toContain('lunation-new-moon-mercury')
  })

  it('should never let the pins take more than two rows, so the aspect head always survives', () => {
    const rows = plate([
      station('stationing-direct'),
      lunation('full-moon', 'sun', true),
      aspect({ id: 'head', transitPlanet: 'sun', targetKey: 'mc', targetKind: 'angle', exactInDays: 0.2 }),
      aspect({ id: 'a2', transitPlanet: 'sun', targetKey: 'venus', exactInDays: 1 }),
      aspect({ id: 'a3', transitPlanet: 'mars', targetKey: 'mercury', exactInDays: 2 }),
      aspect({ id: 'a4', transitPlanet: 'mars', targetKey: 'venus', exactInDays: 3 }),
      aspect({ id: 'a5', transitPlanet: 'venus', targetKey: 'mercury', exactInDays: 4 }),
      aspect({ id: 'a6', transitPlanet: 'mercury', targetKey: 'sun', exactInDays: 0.5 }),
      aspect({ id: 'a7', transitPlanet: 'mercury', targetKey: 'venus', exactInDays: 1 }),
      aspect({ id: 'a8', transitPlanet: 'venus', targetKey: 'sun', exactInDays: 1.2 }),
      aspect({ id: 'tail', transitPlanet: 'venus', targetKey: 'mars', exactInDays: 6 }),
    ])

    expect(rows.map((row) => row.key)).toContain('head')
    expect(rows.map((row) => row.key)).not.toContain('tail')
    expect(rows).toHaveLength(SKY_PLATE_MAX_ROWS)
  })

  it('should not pin a shadow arc, but should admit it to the tail on its score', () => {
    const rows = plate([
      station('pre-shadow'),
      aspect({ id: 'a1', transitPlanet: 'sun', targetKey: 'mc', targetKind: 'angle', exactInDays: 0.2 }),
      aspect({ id: 'a2', transitPlanet: 'saturn', targetKey: 'sun', exactInDays: 0.3 }),
      aspect({ id: 'a3', transitPlanet: 'mars', targetKey: 'moon', exactInDays: 0.4 }),
    ])

    expect(rows.map((row) => row.key)).toContain('rx-pre-shadow')
  })
})

describe('[selectSkyPlate] planet caps', () => {
  it('Given one transiting planet aspecting four natal points, should keep only three of them', () => {
    const rows = plate([
      aspect({ id: 'v1', transitPlanet: 'venus', targetKey: 'sun', exactInDays: 0.1 }),
      aspect({ id: 'v2', transitPlanet: 'venus', targetKey: 'moon', exactInDays: 0.2 }),
      aspect({ id: 'v3', transitPlanet: 'venus', targetKey: 'mars', exactInDays: 0.3 }),
      aspect({ id: 'v4', transitPlanet: 'venus', targetKey: 'mercury', exactInDays: 0.4 }),
    ])

    expect(rows.map((row) => row.key)).toEqual(['v1', 'v2', 'v3'])
  })

  it('Given two simultaneous transiting-Moon contacts, should keep only one', () => {
    const rows = plate([
      aspect({ id: 'm1', transitPlanet: 'moon', targetKey: 'sun', exactInDays: 0.05 }),
      aspect({ id: 'm2', transitPlanet: 'moon', targetKey: 'mars', exactInDays: 0.1 }),
    ])

    expect(rows.map((row) => row.key)).toEqual(['m1'])
  })
})

describe('[selectSkyPlate] eligible passages', () => {
  it('should keep the most recently ingressed passage, not the one in the first decan', () => {
    const rows = plate([
      passage('mars', 'aries', 18),
      passage('mercury', 'gemini', 1),
      passage('venus', 'pisces', 30),
    ])

    expect(rows.map((row) => row.key)).toEqual(['passage-mercury'])
  })

  it('should keep every fresh ingress and drop an older standing passage behind them', () => {
    const rows = plate([
      passage('mercury', 'gemini', 2),
      passage('venus', 'pisces', 5),
      passage('mars', 'aries', 40),
    ])

    expect(rows.map((row) => row.key)).toEqual(['passage-mercury', 'passage-venus'])
  })
})

describe('[selectSkyPlate] tail quality gate', () => {
  it('Given three live aspects and standing occupancies, should not pad the tail with old passages', () => {
    const rows = plate([
      aspect({ id: 'a1', transitPlanet: 'sun', targetKey: 'venus' }),
      aspect({ id: 'a2', transitPlanet: 'mars', targetKey: 'mercury' }),
      aspect({ id: 'a3', transitPlanet: 'venus', targetKey: 'mars' }),
      passage('mercury', 'gemini', 30),
      passage('venus', 'pisces', 40),
      passage('mars', 'aries', 50),
    ])

    expect(rows.map((row) => row.key)).toEqual(['a1', 'a2', 'a3'])
  })

  it('Given six live dated aspects across four transiting planets, should render all six', () => {
    const rows = plate([
      aspect({ id: 'a1', transitPlanet: 'sun', targetKey: 'venus' }),
      aspect({ id: 'a2', transitPlanet: 'sun', targetKey: 'mars' }),
      aspect({ id: 'a3', transitPlanet: 'mars', targetKey: 'mercury' }),
      aspect({ id: 'a4', transitPlanet: 'mars', targetKey: 'venus' }),
      aspect({ id: 'a5', transitPlanet: 'venus', targetKey: 'mars' }),
      aspect({ id: 'a6', transitPlanet: 'mercury', targetKey: 'moon' }),
    ])

    expect(rows).toHaveLength(6)
  })

  it('should admit a dateless aspect to the head but never to the tail', () => {
    const rows = plate([
      aspect({ id: 'd1', transitPlanet: 'mercury', targetKey: 'venus', exactInDays: null, exactAt: null }),
      aspect({ id: 'd2', transitPlanet: 'mars', targetKey: 'mercury', exactInDays: null, exactAt: null }),
      aspect({ id: 'd3', transitPlanet: 'venus', targetKey: 'mars', exactInDays: null, exactAt: null }),
      aspect({ id: 'd4', transitPlanet: 'mercury', targetKey: 'mars', exactInDays: null, exactAt: null }),
    ])

    expect(rows.map((row) => row.key)).toEqual(['d1', 'd2', 'd3'])
  })
})

describe('[selectSkyPlate] the natal Moon belongs on the plate', () => {
  it('Given a lunation on the natal Moon, should keep it as a candidate and give it a row', () => {
    expect(candidatesOf([lunation('full-moon', 'moon')])).toHaveLength(1)
    expect(plate([lunation('full-moon', 'moon')]).map((row) => row.key)).toEqual([
      'lunation-full-moon-moon',
    ])
  })

  it('Given an eclipse on the natal Moon, should score it at the top of the ladder', () => {
    expect(listPriorityOf(candidateFor(lunation('new-moon', 'moon', true)), DAY_START)).toBe(9)
  })
})

describe('[selectSkyPlate] stability', () => {
  it('should return the same order twice within one civil day', () => {
    const insights = [
      aspect({ id: 'a1', transitPlanet: 'venus', targetKey: 'sun', exactInDays: 1 }),
      aspect({ id: 'a2', transitPlanet: 'mars', targetKey: 'moon', exactInDays: 1 }),
      station('mid-rx'),
    ]
    const morning = selectSkyPlate({ insights, now: new Date('2026-03-10T07:00:00.000Z'), timeZone: TIME_ZONE })
    const evening = selectSkyPlate({ insights, now: new Date('2026-03-10T22:00:00.000Z'), timeZone: TIME_ZONE })

    expect(morning.map((row) => row.key)).toEqual(evening.map((row) => row.key))
  })
})
