import { describe, it, expect, vi } from 'vitest'
import { CARDINAL_PHASE_HALF_WIDTH_DEG } from './moon-phase'

const sunMoonDeltaMock = vi.fn()

vi.mock('./sun-moon-delta', async () => {
  const actual = await vi.importActual<typeof import('./sun-moon-delta')>('./sun-moon-delta')
  return { ...actual, sunMoonDelta: sunMoonDeltaMock }
})

const {
  lunarStationAt,
  moonPhaseAngleAt,
  moonPhaseAt,
  isLunarStation,
  lunarStationEclipseEvent,
  resolveCurrentLunarStation,
} = await import('./lunar-station')

const AT = new Date('2026-06-30T21:00:00Z')
const MS_PER_DAY = 24 * 60 * 60 * 1000

const atElongation = (angleDeg: number): void => {
  const signed = angleDeg >= 180 ? angleDeg - 360 : angleDeg
  sunMoonDeltaMock.mockReturnValue(signed)
}

describe('[lunarStationAt]', () => {
  it('Given an angle exactly on the full station lower edge, should read as full', () => {
    atElongation(180 - CARDINAL_PHASE_HALF_WIDTH_DEG)
    expect(lunarStationAt(AT)).toBe('full')
  })

  it('Given an angle one hair below the full station lower edge, should read as no station', () => {
    atElongation(180 - CARDINAL_PHASE_HALF_WIDTH_DEG - 0.001)
    expect(moonPhaseAt(AT)).toBe('waxingGibbous')
    expect(lunarStationAt(AT)).toBeNull()
  })

  it('Given an angle exactly on the full station upper edge, should read as no station', () => {
    atElongation(180 + CARDINAL_PHASE_HALF_WIDTH_DEG)
    expect(moonPhaseAt(AT)).toBe('waningGibbous')
    expect(lunarStationAt(AT)).toBeNull()
  })

  it('Given an angle one hair inside the full station upper edge, should read as full', () => {
    atElongation(180 + CARDINAL_PHASE_HALF_WIDTH_DEG - 0.001)
    expect(lunarStationAt(AT)).toBe('full')
  })

  it('Given angles across the new-moon wrap, should honour both edges', () => {
    atElongation(360 - CARDINAL_PHASE_HALF_WIDTH_DEG)
    expect(lunarStationAt(AT)).toBe('new')
    atElongation(360 - CARDINAL_PHASE_HALF_WIDTH_DEG - 0.001)
    expect(lunarStationAt(AT)).toBeNull()
    atElongation(CARDINAL_PHASE_HALF_WIDTH_DEG - 0.001)
    expect(lunarStationAt(AT)).toBe('new')
    atElongation(CARDINAL_PHASE_HALF_WIDTH_DEG)
    expect(lunarStationAt(AT)).toBeNull()
  })

  it('Given both quadratures, should read as their own stations rather than one half moon', () => {
    atElongation(90)
    expect(lunarStationAt(AT)).toBe('firstQuarter')
    atElongation(270)
    expect(lunarStationAt(AT)).toBe('thirdQuarter')
  })

  it('Given an ephemeris miss, should return null rather than an angle', () => {
    sunMoonDeltaMock.mockReturnValue(null)
    expect(moonPhaseAngleAt(AT)).toBeNull()
    expect(lunarStationAt(AT)).toBeNull()
  })
})

describe('[isLunarStation]', () => {
  it('Given the four stations, should admit them and reject every intermediate phase', () => {
    expect(isLunarStation('new')).toBe(true)
    expect(isLunarStation('firstQuarter')).toBe(true)
    expect(isLunarStation('full')).toBe(true)
    expect(isLunarStation('thirdQuarter')).toBe(true)
    expect(isLunarStation('waxingCrescent')).toBe(false)
    expect(isLunarStation('waxingGibbous')).toBe(false)
    expect(isLunarStation('waningGibbous')).toBe(false)
    expect(isLunarStation('waningCrescent')).toBe(false)
  })
})

describe('[lunarStationEclipseEvent]', () => {
  it('Given a quadrature, should map to no eclipse event', () => {
    expect(lunarStationEclipseEvent('firstQuarter')).toBeNull()
    expect(lunarStationEclipseEvent('thirdQuarter')).toBeNull()
    expect(lunarStationEclipseEvent('new')).toBe('new')
    expect(lunarStationEclipseEvent('full')).toBe('full')
  })
})

describe('[resolveCurrentLunarStation]', () => {
  it('Given no station occurring, should return null without searching for an instant', () => {
    atElongation(140)
    expect(resolveCurrentLunarStation(AT)).toBeNull()
  })
})

describe('[lunarStationInstantsBack]', () => {
  it('Given a null search result mid-walk, should truncate rather than return an empty series', async () => {
    vi.resetModules()
    const findLunationInstantMock = vi.fn()
    vi.doMock('./find-lunation-instant', () => ({ findLunationInstant: findLunationInstantMock }))
    const { lunarStationInstantsBack: walk } = await import('./lunar-station')

    findLunationInstantMock
      .mockReturnValueOnce('2026-05-31T08:46:55.000Z')
      .mockReturnValueOnce(null)

    const instants = walk({
      station: 'full',
      fromInstant: '2026-06-29T23:57:41.000Z',
      notBefore: new Date('2026-01-01T00:00:00Z'),
      maxInstants: 8,
    })

    expect(instants).toEqual(['2026-06-29T23:57:41.000Z', '2026-05-31T08:46:55.000Z'])
    vi.doUnmock('./find-lunation-instant')
    vi.resetModules()
  })
})

describe('[lunarStationInstantsBack] against the real ephemeris', () => {
  it('Given a live full moon, should chain anchors and cover the whole 180-day window', async () => {
    vi.resetModules()
    vi.doUnmock('./sun-moon-delta')
    const { lunarStationInstantsBack: walk } = await import('./lunar-station')
    const { findLunationInstant } = await import('./find-lunation-instant')

    const now = new Date('2026-06-30T21:00:00Z')
    const instants = walk({
      station: 'full',
      fromInstant: '2026-06-29T23:57:41.095Z',
      notBefore: new Date(now.getTime() - 180 * MS_PER_DAY),
      maxInstants: 8,
    })

    expect(instants.length).toBeGreaterThanOrEqual(6)
    for (let index = 1; index < instants.length; index++) {
      const gapDays =
        (new Date(instants[index - 1] as string).getTime() -
          new Date(instants[index] as string).getTime()) /
        MS_PER_DAY
      expect(gapDays).toBeGreaterThan(29.26)
      expect(gapDays).toBeLessThan(29.84)
    }

    const naiveDeepAnchor = new Date(now.getTime() - 6 * 29.530589 * MS_PER_DAY)
    expect(findLunationInstant(naiveDeepAnchor, 'full-moon')).not.toBe(instants[6])
    vi.resetModules()
  })
})
