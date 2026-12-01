import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  horoscopeConstructions: 0,
  celestialBodiesOverride: undefined as unknown,
}))

const HEALTHY_CELESTIAL_BODIES = {
  sun: {
    ChartPosition: { Ecliptic: { DecimalDegrees: 10 } },
    Sign: { label: 'Aries' },
  },
  moon: {
    ChartPosition: { Ecliptic: { DecimalDegrees: 40 } },
    Sign: { label: 'Taurus' },
  },
}

const fixedHoroscopeModule = vi.hoisted(() => () => {
  class Origin {
    constructor(_args: unknown) {}
  }
  class Horoscope {
    CelestialBodies: unknown
    constructor(_args: unknown) {
      mocks.horoscopeConstructions += 1
      this.CelestialBodies =
        mocks.celestialBodiesOverride !== undefined
          ? mocks.celestialBodiesOverride
          : HEALTHY_CELESTIAL_BODIES
    }
  }
  return { Origin, Horoscope }
})

vi.mock('circular-natal-horoscope-js', fixedHoroscopeModule)

describe('[getSky] minute-keyed cache', () => {
  beforeEach(() => {
    vi.resetModules()
    mocks.horoscopeConstructions = 0
    mocks.celestialBodiesOverride = undefined
  })

  it('Given two Dates within the same minute, should return a cache hit without recomputing', async () => {
    const { getSky } = await import('./get-sky')
    const first = getSky(new Date('2026-05-15T18:41:12Z'))
    const second = getSky(new Date('2026-05-15T18:41:48Z'))
    expect(mocks.horoscopeConstructions).toBe(1)
    expect(second).toBe(first)
  })

  it('Given two Dates across a minute boundary, should recompute', async () => {
    const { getSky } = await import('./get-sky')
    getSky(new Date('2026-05-15T18:41:59Z'))
    getSky(new Date('2026-05-15T18:42:00Z'))
    expect(mocks.horoscopeConstructions).toBe(2)
  })

  it('Given more distinct minutes than the cache can hold, should evict the oldest entry rather than the newest', async () => {
    const { getSky } = await import('./get-sky')
    const SKY_CACHE_MAX = 512
    const baseMinute = Date.UTC(2026, 0, 1, 0, 0, 0)
    const atMinute = (n: number) => new Date(baseMinute + n * 60_000)

    for (let n = 0; n < SKY_CACHE_MAX; n++) {
      getSky(atMinute(n))
    }
    expect(mocks.horoscopeConstructions).toBe(SKY_CACHE_MAX)

    getSky(atMinute(SKY_CACHE_MAX))
    expect(mocks.horoscopeConstructions).toBe(SKY_CACHE_MAX + 1)

    getSky(atMinute(SKY_CACHE_MAX - 1))
    expect(mocks.horoscopeConstructions).toBe(SKY_CACHE_MAX + 1)

    getSky(atMinute(0))
    expect(mocks.horoscopeConstructions).toBe(SKY_CACHE_MAX + 2)
  })

  it('Given a cached snapshot, should be frozen so a downstream consumer cannot mutate the shared cache entry', async () => {
    const { getSky } = await import('./get-sky')
    const snapshot = getSky(new Date('2026-05-15T18:41:12Z'))
    expect(Object.isFrozen(snapshot)).toBe(true)
    expect(Object.isFrozen(snapshot.moonPhase)).toBe(true)
    expect(Object.isFrozen(snapshot.sun)).toBe(true)
    expect(Object.isFrozen(snapshot.moon)).toBe(true)
  })
})

describe('[getSky] degraded fallback shape', () => {
  beforeEach(() => {
    vi.resetModules()
    mocks.horoscopeConstructions = 0
    mocks.celestialBodiesOverride = undefined
  })

  it('Given the horoscope lib returns no CelestialBodies, should return a self-consistent new-moon snapshot flagged degraded, never a fabricated full moon', async () => {
    mocks.celestialBodiesOverride = null
    const { getSky } = await import('./get-sky')

    const snapshot = getSky(new Date('2026-05-15T18:41:12Z'))

    expect(snapshot).toEqual({
      moonPhase: { phase: 'new', illumination: 0, age: 0, waxing: true },
      sun: {},
      moon: {},
      degraded: true,
    })
  })

  it('Given the horoscope lib returns non-finite Sun/Moon longitudes, should return the same self-consistent degraded snapshot', async () => {
    mocks.celestialBodiesOverride = {
      sun: { ChartPosition: { Ecliptic: { DecimalDegrees: Number.NaN } }, Sign: { label: 'Aries' } },
      moon: { ChartPosition: { Ecliptic: { DecimalDegrees: 40 } }, Sign: { label: 'Taurus' } },
    }
    const { getSky } = await import('./get-sky')

    const snapshot = getSky(new Date('2026-05-15T18:41:12Z'))

    expect(snapshot).toEqual({
      moonPhase: { phase: 'new', illumination: 0, age: 0, waxing: true },
      sun: {},
      moon: {},
      degraded: true,
    })
  })
})

describe('[getSky] 2026-08-12 regression — real ephemeris, the reported bug (Ruling 1)', () => {
  it('Given the real total solar eclipse new moon at 2026-08-12T17:37:58Z, should still label the phase "new" a full 12 hours later', async () => {
    vi.resetModules()
    vi.doUnmock('circular-natal-horoscope-js')
    const { getSky } = await import('./get-sky')

    const twelveHoursLater = new Date('2026-08-13T05:37:58.125Z')
    const sky = getSky(twelveHoursLater)

    expect(sky.degraded).toBeUndefined()
    expect(sky.moonPhase.phase).toBe('new')

    vi.doMock('circular-natal-horoscope-js', fixedHoroscopeModule)
    vi.resetModules()
  })
})
