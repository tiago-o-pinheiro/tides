import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import type { WeatherSnapshotInput } from '../open-meteo.client'
import { resetRoomSkyCache } from '../../../services/weather/room-sky-cache'
import {
  MIN_COVERAGE,
  MIN_DISTINCT_CELLS,
  MIN_LOCATED_USERS,
  SAMPLE_CELLS_MAX,
} from '../../../services/weather/room-sky.config'
import { GetRoomSkyUseCase } from './get-room-sky.use-case'

const mocks = vi.hoisted(() => ({
  queryRaw: vi.fn(),
  getCachedWeatherSnapshot: vi.fn(),
}))

vi.mock('../../../services/db/prisma', () => ({
  prisma: { $queryRaw: mocks.queryRaw },
}))

vi.mock('../../../services/weather/weather-cache', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../../services/weather/weather-cache')>()),
  getCachedWeatherSnapshot: mocks.getCachedWeatherSnapshot,
}))

const snapshot = (weatherCode: number, cloudCoverPct: number): WeatherSnapshotInput => ({
  temperatureC: 21,
  apparentTemperatureC: 21,
  weatherCode,
  cloudCoverPct,
  precipitationMm: 0,
  humidityPct: 50,
  pressureHpa: 1015,
  windSpeedMs: 2,
  isDay: false,
  uvIndexMax: 4,
  sunriseAt: null,
  sunsetAt: null,
  utcOffsetSeconds: 0,
})

const census = (
  cells: readonly { latCell: number; lngCell: number; userCount: number }[],
  locatedUserTotal?: number,
) => {
  const total =
    locatedUserTotal ?? cells.reduce((sum, cell) => sum + cell.userCount, 0)
  return cells.map((cell) => ({ ...cell, locatedUserTotal: total }))
}

type CensusUser = { latCell: number; lngCell: number; roomSkyExcluded?: boolean }

// Stands in for Postgres: the objection predicate lives in one WHERE, ahead of
// both the per-cell COUNT and the window SUM the coverage floor divides by, so
// an objecting user leaves the tallies and the denominator together. The SQL
// itself is pinned in `user-location-cell.repository.spec.ts`.
const censusOfUsers = (users: readonly CensusUser[]) => {
  const counted = users.filter((user) => user.roomSkyExcluded !== true)
  const byCell = new Map<string, { latCell: number; lngCell: number; userCount: number }>()
  for (const user of counted) {
    const key = `${user.latCell}|${user.lngCell}`
    const cell = byCell.get(key) ?? { latCell: user.latCell, lngCell: user.lngCell, userCount: 0 }
    byCell.set(key, { ...cell, userCount: cell.userCount + 1 })
  }
  const cells = [...byCell.values()].sort(
    (a, b) => b.userCount - a.userCount || a.latCell - b.latCell || a.lngCell - b.lngCell,
  )
  return census(cells)
}

const usersIn = (cell: { latCell: number; lngCell: number }, count: number): CensusUser[] =>
  Array.from({ length: count }, () => ({ ...cell }))

const CELLS = [
  { latCell: 82, lngCell: 4, userCount: 200 },
  { latCell: -48, lngCell: -94, userCount: 150 },
  { latCell: -3, lngCell: -98, userCount: 100 },
]

describe('[GetRoomSkyUseCase]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    resetRoomSkyCache()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-08-26T21:05:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given fewer located users than the floor, should return null without asking upstream for weather', async () => {
    mocks.queryRaw.mockResolvedValue(
      census([
        { latCell: 82, lngCell: 4, userCount: 1 },
        { latCell: -48, lngCell: -94, userCount: 1 },
        { latCell: -3, lngCell: -98, userCount: MIN_LOCATED_USERS - 3 },
      ]),
    )

    await expect(new GetRoomSkyUseCase().execute()).resolves.toBeNull()
    expect(mocks.getCachedWeatherSnapshot).not.toHaveBeenCalled()
  })

  it('Given every located user in too few cells, should return null before spending a fetch — the room would mean here', async () => {
    mocks.queryRaw.mockResolvedValue(
      census(CELLS.slice(0, MIN_DISTINCT_CELLS - 1)),
    )

    await expect(new GetRoomSkyUseCase().execute()).resolves.toBeNull()
    expect(mocks.getCachedWeatherSnapshot).not.toHaveBeenCalled()
  })

  it('Given the sampled cells covering too little of the population, should return null before spending a fetch', async () => {
    const sampled = CELLS.reduce((sum, cell) => sum + cell.userCount, 0)
    mocks.queryRaw.mockResolvedValue(census(CELLS, Math.ceil(sampled / MIN_COVERAGE) + 100))

    await expect(new GetRoomSkyUseCase().execute()).resolves.toBeNull()
    expect(mocks.getCachedWeatherSnapshot).not.toHaveBeenCalled()
  })

  it('Given a second call in the same bucket, should issue no second query and no second fetch', async () => {
    mocks.queryRaw.mockResolvedValue(census(CELLS))
    mocks.getCachedWeatherSnapshot.mockResolvedValue(snapshot(0, 0))

    const first = await new GetRoomSkyUseCase().execute()
    const second = await new GetRoomSkyUseCase().execute()

    expect(mocks.queryRaw).toHaveBeenCalledTimes(1)
    expect(mocks.getCachedWeatherSnapshot).toHaveBeenCalledTimes(CELLS.length)
    expect(second).toEqual(first)
  })

  it('Given an absent room sky, should cache the absence for the bucket rather than recompute it', async () => {
    mocks.queryRaw.mockResolvedValue(census([{ latCell: 82, lngCell: 4, userCount: 2 }]))

    await expect(new GetRoomSkyUseCase().execute()).resolves.toBeNull()
    await expect(new GetRoomSkyUseCase().execute()).resolves.toBeNull()

    expect(mocks.queryRaw).toHaveBeenCalledTimes(1)
  })

  it('Given concurrent callers in the same bucket, should compute once and share the result', async () => {
    mocks.queryRaw.mockResolvedValue(census(CELLS))
    mocks.getCachedWeatherSnapshot.mockResolvedValue(snapshot(0, 0))

    const [first, second] = await Promise.all([
      new GetRoomSkyUseCase().execute(),
      new GetRoomSkyUseCase().execute(),
    ])

    expect(mocks.queryRaw).toHaveBeenCalledTimes(1)
    expect(mocks.getCachedWeatherSnapshot).toHaveBeenCalledTimes(CELLS.length)
    expect(second).toEqual(first)
  })

  it('Given the next thirty-minute bucket, should recompute rather than serve the previous one', async () => {
    mocks.queryRaw.mockResolvedValue(census(CELLS))
    mocks.getCachedWeatherSnapshot.mockResolvedValue(snapshot(0, 0))

    await new GetRoomSkyUseCase().execute()
    vi.setSystemTime(new Date('2026-08-26T21:35:00.000Z'))
    await new GetRoomSkyUseCase().execute()

    expect(mocks.queryRaw).toHaveBeenCalledTimes(2)
  })

  it('Given the sampled cells, should ask for weather at each cell centre', async () => {
    mocks.queryRaw.mockResolvedValue(census(CELLS))
    mocks.getCachedWeatherSnapshot.mockResolvedValue(snapshot(0, 0))

    await new GetRoomSkyUseCase().execute()

    expect(mocks.getCachedWeatherSnapshot.mock.calls.map((call) => call.slice(0, 2))).toEqual([
      [41.25, 2.25],
      [-23.75, -46.75],
      [-1.25, -48.75],
    ])
  })

  it('Given more occupied cells than the cap, should bind the cap as the query limit', async () => {
    mocks.queryRaw.mockResolvedValue([])

    await new GetRoomSkyUseCase().execute()

    expect(mocks.queryRaw.mock.calls[0]?.[0]?.values).toContain(SAMPLE_CELLS_MAX)
  })

  it('Given every weather fetch failing, should return null rather than a fabricated sky', async () => {
    mocks.queryRaw.mockResolvedValue(census(CELLS))
    mocks.getCachedWeatherSnapshot.mockResolvedValue(null)

    await expect(new GetRoomSkyUseCase().execute()).resolves.toBeNull()
  })

  it('Given one cell failing so coverage drops below the floor, should return null rather than describe the rest', async () => {
    mocks.queryRaw.mockResolvedValue(census(CELLS))
    mocks.getCachedWeatherSnapshot
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(snapshot(3, 90))
      .mockResolvedValueOnce(snapshot(0, 0))

    await expect(new GetRoomSkyUseCase().execute()).resolves.toBeNull()
  })

  it('Given every cell answering, should weight each condition by the users standing in it', async () => {
    mocks.queryRaw.mockResolvedValue(census(CELLS))
    mocks.getCachedWeatherSnapshot
      .mockResolvedValueOnce(snapshot(0, 0))
      .mockResolvedValueOnce(snapshot(1, 10))
      .mockResolvedValueOnce(snapshot(61, 100))

    await expect(new GetRoomSkyUseCase().execute()).resolves.toEqual({
      condition: 'clear',
      share: 'most',
      computedAt: '2026-08-26T21:00:00.000Z',
    })
  })

  it('Given no condition reaching a plurality, should say the room is scattered and name no share', async () => {
    mocks.queryRaw.mockResolvedValue(
      census([
        { latCell: 82, lngCell: 4, userCount: 100 },
        { latCell: -48, lngCell: -94, userCount: 100 },
        { latCell: -3, lngCell: -98, userCount: 90 },
      ]),
    )
    mocks.getCachedWeatherSnapshot
      .mockResolvedValueOnce(snapshot(0, 0))
      .mockResolvedValueOnce(snapshot(3, 90))
      .mockResolvedValueOnce(snapshot(61, 100))

    await expect(new GetRoomSkyUseCase().execute()).resolves.toEqual({
      condition: 'scattered',
      computedAt: '2026-08-26T21:00:00.000Z',
    })
  })

  it('Given a user who has objected to the count, should leave their cell out of the room entirely', async () => {
    mocks.queryRaw.mockResolvedValue(
      censusOfUsers([
        ...usersIn(CELLS[0]!, 12),
        ...usersIn(CELLS[1]!, 10),
        ...usersIn(CELLS[2]!, 8),
        { latCell: 20, lngCell: 60, roomSkyExcluded: true },
      ]),
    )
    mocks.getCachedWeatherSnapshot.mockResolvedValue(snapshot(0, 0))

    await new GetRoomSkyUseCase().execute()

    expect(mocks.getCachedWeatherSnapshot.mock.calls.map((call) => call.slice(0, 2))).toEqual([
      [41.25, 2.25],
      [-23.75, -46.75],
      [-1.25, -48.75],
    ])
  })

  it('Given objections that take the room under the located-users floor, should go silent rather than speak for the rest', async () => {
    mocks.queryRaw.mockResolvedValue(
      censusOfUsers([
        ...usersIn(CELLS[0]!, MIN_LOCATED_USERS - 20),
        ...usersIn(CELLS[1]!, 10),
        ...usersIn(CELLS[2]!, 9),
        { ...CELLS[2]!, roomSkyExcluded: true },
      ]),
    )

    await expect(new GetRoomSkyUseCase().execute()).resolves.toBeNull()
    expect(mocks.getCachedWeatherSnapshot).not.toHaveBeenCalled()
  })

  it('Given objectors, should keep them out of the coverage denominator too, not only the cell tallies', async () => {
    const speaking = [
      ...usersIn(CELLS[0]!, 20),
      ...usersIn(CELLS[1]!, 20),
      ...usersIn(CELLS[2]!, 20),
    ]
    const objectors: CensusUser[] = Array.from({ length: 40 }, () => ({
      latCell: 20,
      lngCell: 60,
      roomSkyExcluded: true,
    }))
    mocks.getCachedWeatherSnapshot.mockResolvedValue(snapshot(0, 0))

    mocks.queryRaw.mockResolvedValue(censusOfUsers([...speaking, ...objectors]))
    await expect(new GetRoomSkyUseCase().execute()).resolves.toEqual({
      condition: 'clear',
      share: 'most',
      computedAt: '2026-08-26T21:00:00.000Z',
    })

    resetRoomSkyCache()
    mocks.queryRaw.mockResolvedValue(
      census(censusOfUsers(speaking), speaking.length + objectors.length),
    )
    await expect(new GetRoomSkyUseCase().execute()).resolves.toBeNull()
  })

  it('Given a room read at an odd moment, should stamp it with the bucket and never the wall clock — the exact time is the moment some unnamed user opened Tides', async () => {
    vi.setSystemTime(new Date('2026-08-26T21:23:47.318Z'))
    mocks.queryRaw.mockResolvedValue(census(CELLS))
    mocks.getCachedWeatherSnapshot.mockResolvedValue(snapshot(0, 0))

    const summary = await new GetRoomSkyUseCase().execute()

    expect(summary?.computedAt).toBe('2026-08-26T21:00:00.000Z')
  })

  it('Given no user with a saved location, should return null', async () => {
    mocks.queryRaw.mockResolvedValue([])

    await expect(new GetRoomSkyUseCase().execute()).resolves.toBeNull()
    expect(mocks.getCachedWeatherSnapshot).not.toHaveBeenCalled()
  })
})
