import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { MoodEntry as PrismaMoodEntry, WeatherSnapshot as PrismaWeatherSnapshot } from '@prisma/client'

const getUniqueMock = vi.fn()
const getManyMock = vi.fn()
const countMock = vi.fn()

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = getUniqueMock
  },
}))

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryInclude: { weatherSnapshot: true },
  MoodEntryRepository: class {
    getMany = getManyMock
    count = countMock
  },
}))

const { assemblePatternInput, countRecentEntries } = await import('./assemble-pattern-input.use-case')

const CAPTURED_AT = new Date('2026-07-01T12:00:00.000Z')

type Row = PrismaMoodEntry & { weatherSnapshot?: PrismaWeatherSnapshot | null }

const weatherRow = (overrides: Partial<PrismaWeatherSnapshot> = {}): PrismaWeatherSnapshot => ({
  id: 'w-1',
  moodEntryId: 'm-1',
  temperatureC: 20,
  apparentTemperatureC: 19,
  weatherCode: 3,
  cloudCoverPct: 40,
  precipitationMm: 0,
  humidityPct: 55,
  pressureHpa: 1015,
  windSpeedMs: 3,
  isDay: true,
  uvIndexMax: 5,
  sunriseAt: null,
  sunsetAt: null,
  isReplayFetched: null,
  isLiveAnchored: null,
  createdAt: CAPTURED_AT,
  ...overrides,
})

const moodRow = (overrides: Partial<Row> = {}): Row => ({
  id: 'm-1',
  userId: 'user-1',
  intensity: 3,
  moodSlot: 2,
  descriptor: 'steady',
  reflection: '',
  capturedAt: CAPTURED_AT,
  moonPhase: null,
  moonSign: 'cancer',
  astroSnapshot: null,
  localDayKey: '2026-07-01',
  lightBucket: null,
  placeLabel: null,
  placeLat: null,
  placeLng: null,
  firstWordsReadingAt: null,
  safetyFlag: false,
  createdAt: CAPTURED_AT,
  updatedAt: CAPTURED_AT,
  weatherSnapshot: weatherRow(),
  ...overrides,
})

const run = (rows: Row[], user: unknown = { isPremium: false, natalChart: null }) => {
  getUniqueMock.mockResolvedValue(user)
  getManyMock.mockResolvedValue(rows)
  return assemblePatternInput('user-1', { windowKey: '2026-W27', now: new Date('2026-07-02T00:00:00.000Z') })
}

describe('[assemblePatternInput]', () => {
  beforeEach(() => {
    getUniqueMock.mockReset()
    getManyMock.mockReset()
    countMock.mockReset()
  })

  it('Given a day kept with words and no mood, should leave it out so its placeholder degree is never read as a feeling', async () => {
    const result = await run([
      moodRow({ id: 'a', localDayKey: '2026-06-30', intensity: 4, moodSlot: 3, descriptor: 'inquieta' }),
      moodRow({ id: 'b', localDayKey: '2026-07-01', intensity: 3, moodSlot: null, descriptor: '', reflection: 'Llamé a mi hermana.' }),
      moodRow({ id: 'c', localDayKey: '2026-07-02', intensity: 3, moodSlot: null, descriptor: '   ' }),
    ])

    expect(result.days.map((day) => day.localDayKey)).toEqual(['2026-06-30'])
  })

  it('Given an older free-word day with no dial slot, should keep it with the degree that was chosen', async () => {
    const result = await run([moodRow({ id: 'a', intensity: 4, moodSlot: null, descriptor: 'inquieto' })])

    expect(result.days).toHaveLength(1)
    expect(result.days[0]).toMatchObject({ localDayKey: '2026-07-01', intensity: 4, moodSlot: null })
  })

  it('Given days that all hold a mood, should carry each one with its degree and slot as before', async () => {
    const result = await run([
      moodRow({ id: 'a', localDayKey: '2026-06-30', intensity: 2, moodSlot: 1 }),
      moodRow({ id: 'b', localDayKey: '2026-07-01', intensity: 5, moodSlot: 4 }),
    ])

    expect(result.days.map(({ localDayKey, intensity, moodSlot }) => ({ localDayKey, intensity, moodSlot }))).toEqual([
      { localDayKey: '2026-06-30', intensity: 2, moodSlot: 1 },
      { localDayKey: '2026-07-01', intensity: 5, moodSlot: 4 },
    ])
  })

  it('Given a null-localDayKey row, should skip it entirely', async () => {
    const result = await run([
      moodRow({ id: 'a', localDayKey: '2026-07-01', weatherSnapshot: weatherRow() }),
      moodRow({ id: 'b', localDayKey: null, weatherSnapshot: weatherRow() }),
    ])
    expect(result.days).toHaveLength(1)
    expect(result.days[0]?.localDayKey).toBe('2026-07-01')
  })

  it('Given the window query, should scope by userId and the 180-day capturedAt floor', async () => {
    await run([moodRow()])
    const args = getManyMock.mock.calls[0]?.[0]
    expect(args.where.userId).toBe('user-1')
    expect(args.where.localDayKey).toEqual({ not: null })
    const floor = args.where.capturedAt.gte as Date
    const expected = new Date('2026-07-02T00:00:00.000Z').getTime() - 180 * 24 * 60 * 60 * 1000
    expect(floor.getTime()).toBe(expected)
  })

  it('Given replay-flagged weather, should null the entire weather object whether or not the fix was live', async () => {
    const anchored = await run([
      moodRow({ weatherSnapshot: weatherRow({ isLiveAnchored: true, isReplayFetched: true }) }),
    ])
    expect(anchored.days[0]?.weather).toBeNull()

    const savedPlace = await run([
      moodRow({ intensity: 5, weatherSnapshot: weatherRow({ isLiveAnchored: false, isReplayFetched: true }) }),
    ])
    expect(savedPlace.days[0]?.weather).toBeNull()
    expect(savedPlace.days[0]?.intensity).toBe(5)
  })

  it('Given saved-place-fallback weather (isLiveAnchored: false), should keep the weather alongside the mood', async () => {
    const result = await run([
      moodRow({ intensity: 4, weatherSnapshot: weatherRow({ isLiveAnchored: false, isReplayFetched: false }) }),
    ])
    expect(result.days[0]?.weather).not.toBeNull()
    expect(result.days[0]?.weather?.pressureHpa).toBe(1015)
    expect(result.days[0]?.intensity).toBe(4)
  })

  it('Given pre-migration weather (isLiveAnchored: null), should keep the weather alongside the mood', async () => {
    const result = await run([
      moodRow({ intensity: 2, weatherSnapshot: weatherRow({ isLiveAnchored: null, isReplayFetched: null }) }),
    ])
    expect(result.days[0]?.weather).not.toBeNull()
    expect(result.days[0]?.weather?.pressureHpa).toBe(1015)
    expect(result.days[0]?.intensity).toBe(2)
  })

  it('Given non-replayed fresh weather, should pass every field through', async () => {
    const result = await run([
      moodRow({ weatherSnapshot: weatherRow({ isLiveAnchored: true, isReplayFetched: false }) }),
    ])
    expect(result.days[0]?.weather).toEqual({
      temperatureC: 20,
      apparentTemperatureC: 19,
      pressureHpa: 1015,
      humidityPct: 55,
      cloudCoverPct: 40,
      windSpeedMs: 3,
      uvIndexMax: 5,
      precipitationMm: 0,
      weatherCode: 3,
      isDay: true,
    })
  })

  it('Given weather with isReplayFetched left null, should still pass every field through', async () => {
    const result = await run([
      moodRow({ weatherSnapshot: weatherRow({ isLiveAnchored: true, isReplayFetched: null }) }),
    ])
    expect(result.days[0]?.weather).not.toBeNull()
  })

  it('Given a valid waxing moon phase, should decode an angle in (0, pi) and illumination pct', async () => {
    const result = await run([
      moodRow({ moonPhase: { phase: 'waxingGibbous', illumination: 0.75, age: 11 } }),
    ])
    const angle = result.days[0]?.moonPhaseAngle
    expect(angle).not.toBeNull()
    expect(angle as number).toBeGreaterThan(0)
    expect(angle as number).toBeLessThan(Math.PI)
    expect(result.days[0]?.moonIlluminationPct).toBeCloseTo(75, 5)
  })

  it('Given a waning moon phase at the same illumination, should decode an angle in (pi, 2pi)', async () => {
    const result = await run([
      moodRow({ moonPhase: { phase: 'waningGibbous', illumination: 0.75, age: 20 } }),
    ])
    const angle = result.days[0]?.moonPhaseAngle as number
    expect(angle).toBeGreaterThan(Math.PI)
    expect(angle).toBeLessThan(2 * Math.PI)
  })

  it('Given a garbage moonPhase, should decode to null', async () => {
    const result = await run([moodRow({ moonPhase: { nope: 'x' } as never })])
    expect(result.days[0]?.moonPhaseAngle).toBeNull()
    expect(result.days[0]?.moonIlluminationPct).toBeNull()
  })

  it('Given illumination with no age, no phase name, and no waxing flag, should null the angle instead of defaulting to waxing', async () => {
    const result = await run([moodRow({ moonPhase: { illumination: 0.5 } as never })])
    expect(result.days[0]?.moonPhaseAngle).toBeNull()
    expect(result.days[0]?.moonIlluminationPct).toBeCloseTo(50, 5)
  })

  it('Given illumination with an explicit waxing:false flag and no age or phase, should decode to the waning side', async () => {
    const result = await run([moodRow({ moonPhase: { illumination: 0.75, waxing: false } as never })])
    const angle = result.days[0]?.moonPhaseAngle as number
    expect(angle).toBeGreaterThan(Math.PI)
    expect(angle).toBeLessThan(2 * Math.PI)
  })

  it('Given illumination with an explicit waxing:true flag that disagrees with age, should trust waxing over age', async () => {
    const result = await run([
      moodRow({ moonPhase: { illumination: 0.75, waxing: true, age: 20 } as never }),
    ])
    const angle = result.days[0]?.moonPhaseAngle as number
    expect(angle).toBeGreaterThan(0)
    expect(angle).toBeLessThan(Math.PI)
  })

  const fullTierChart = (moon: Record<string, unknown>): Record<string, unknown> => ({
    tier: 'full',
    chartIntegrity: 'ok',
    positions: { moon: { uncertain: false, ...moon } },
  })

  it('Given a transit moon within 8deg of the natal moon on a full-tier chart, should mark natalMoonContact true', async () => {
    const user = {
      isPremium: false,
      natalChart: fullTierChart({ sign: 'cancer', degreeInSign: 10 }),
    }
    const result = await run(
      [moodRow({ astroSnapshot: { positions: { moon: { sign: 'cancer', degree: 15 } } } as never })],
      user,
    )
    expect(result.days[0]?.natalMoonContact).toBe(true)
  })

  it('Given a transit moon outside 8deg of the natal moon on a full-tier chart, should mark natalMoonContact false', async () => {
    const user = {
      isPremium: false,
      natalChart: fullTierChart({ sign: 'cancer', degreeInSign: 0 }),
    }
    const result = await run(
      [moodRow({ astroSnapshot: { positions: { moon: { sign: 'cancer', degree: 20 } } } as never })],
      user,
    )
    expect(result.days[0]?.natalMoonContact).toBe(false)
  })

  it('Given no natal chart, should null natalMoonContact for every day', async () => {
    const result = await run(
      [moodRow({ astroSnapshot: { positions: { moon: { sign: 'cancer', degree: 15 } } } as never })],
      { isPremium: false, natalChart: null },
    )
    expect(result.days[0]?.natalMoonContact).toBeNull()
  })

  it('Given a partial/malformed astroSnapshot, should null natalMoonContact without throwing', async () => {
    const user = {
      isPremium: false,
      natalChart: fullTierChart({ sign: 'cancer', degreeInSign: 10 }),
    }
    const result = await run(
      [
        moodRow({ id: 'a', localDayKey: '2026-07-01', astroSnapshot: { positions: { sun: { sign: 'leo', degree: 3 } } } as never }),
        moodRow({ id: 'b', localDayKey: '2026-07-02', astroSnapshot: 'not-an-object' as never }),
      ],
      user,
    )
    expect(result.days[0]?.natalMoonContact).toBeNull()
    expect(result.days[1]?.natalMoonContact).toBeNull()
  })

  it('Given a half-tier chart (no birth time), should null natalMoonContact for every day even with a close transit', async () => {
    const user = {
      isPremium: false,
      natalChart: {
        tier: 'half',
        chartIntegrity: 'ok',
        positions: { moon: { sign: 'cancer', degreeInSign: 10, uncertain: false } },
      },
    }
    const result = await run(
      [moodRow({ astroSnapshot: { positions: { moon: { sign: 'cancer', degree: 15 } } } as never })],
      user,
    )
    expect(result.days[0]?.natalMoonContact).toBeNull()
  })

  it('Given a full-tier chart whose moon carries the ephemeris-failure placeholder (uncertain: true), should null natalMoonContact rather than trust the fabricated Aries-0 longitude', async () => {
    const user = {
      isPremium: false,
      natalChart: fullTierChart({ sign: 'Aries', degreeInSign: 0, uncertain: true }),
    }
    const result = await run(
      [moodRow({ astroSnapshot: { positions: { moon: { sign: 'aries', degree: 2 } } } as never })],
      user,
    )
    expect(result.days[0]?.natalMoonContact).toBeNull()
  })

  it('Given a full-tier chart with chartIntegrity "partial" (whole-chart placeholder), should null natalMoonContact even if the moon itself looks plausible', async () => {
    const user = {
      isPremium: false,
      natalChart: {
        tier: 'full',
        chartIntegrity: 'partial',
        positions: { moon: { sign: 'cancer', degreeInSign: 10, uncertain: false } },
      },
    }
    const result = await run(
      [moodRow({ astroSnapshot: { positions: { moon: { sign: 'cancer', degree: 15 } } } as never })],
      user,
    )
    expect(result.days[0]?.natalMoonContact).toBeNull()
  })

  it('Given duplicate localDayKey rows, should keep the last one', async () => {
    const result = await run([
      moodRow({ id: 'a', localDayKey: '2026-07-01', intensity: 2 }),
      moodRow({ id: 'b', localDayKey: '2026-07-01', intensity: 5 }),
    ])
    expect(result.days).toHaveLength(1)
    expect(result.days[0]?.intensity).toBe(5)
  })

  it('Given a premium user, should resolve tier to full and build the seed from windowKey', async () => {
    const result = await run([moodRow()], { isPremium: true, natalChart: null })
    expect(result.tier).toBe('full')
    expect(result.manifestVersion).toBe(1)
    expect(result.seed).toBe('user-1:2026-W27')
  })

  it('Given a user with astrologyEnabled false, should carry that through to the pattern input', async () => {
    const result = await run([moodRow()], {
      isPremium: true,
      natalChart: null,
      astrologyEnabled: false,
    })
    expect(result.astrologyEnabled).toBe(false)
  })

  it('Given a user with no stored astrologyEnabled, should default the pattern input to disabled', async () => {
    const result = await run([moodRow()], { isPremium: true, natalChart: null })
    expect(result.astrologyEnabled).toBe(false)
  })
})

describe('[countRecentEntries]', () => {
  beforeEach(() => {
    countMock.mockReset()
  })

  it('Given a user, should count entries with a non-null localDayKey in the 180-day window', async () => {
    countMock.mockResolvedValue(42)
    const result = await countRecentEntries('user-1', new Date('2026-07-02T00:00:00.000Z'))
    expect(result).toBe(42)
    const args = countMock.mock.calls[0]?.[0]
    expect(args.where.userId).toBe('user-1')
    expect(args.where.localDayKey).toEqual({ not: null })
    const floor = args.where.capturedAt.gte as Date
    const expected = new Date('2026-07-02T00:00:00.000Z').getTime() - 180 * 24 * 60 * 60 * 1000
    expect(floor.getTime()).toBe(expected)
  })
})
