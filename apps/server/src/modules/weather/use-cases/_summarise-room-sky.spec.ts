import { describe, expect, it } from 'vitest'
import {
  MIN_DISTINCT_CELLS,
  MIN_LOCATED_USERS,
} from '../../../services/weather/room-sky.config'
import { type RoomSkyCellCondition } from './_room-sky-grid'
import { summariseRoomSky, type RoomSkyCellReading } from './_summarise-room-sky'

const COMPUTED_AT = '2026-08-26T21:00:00.000Z'

const reading = (condition: RoomSkyCellCondition, userCount: number): RoomSkyCellReading => ({
  condition,
  userCount,
})

const summarise = (readings: RoomSkyCellReading[], locatedUserTotal?: number) =>
  summariseRoomSky({
    readings,
    locatedUserTotal:
      locatedUserTotal ?? readings.reduce((sum, entry) => sum + entry.userCount, 0),
    computedAt: COMPUTED_AT,
  })

describe('[summariseRoomSky]', () => {
  it('Given a dominant condition, should call it most', () => {
    expect(summarise([reading('clear', 70), reading('cloud', 20), reading('rain', 10)])).toEqual({
      condition: 'clear',
      share: 'most',
      computedAt: COMPUTED_AT,
    })
  })

  it('Given a plurality short of most, should call it half', () => {
    expect(summarise([reading('rain', 45), reading('cloud', 35), reading('clear', 20)])).toEqual({
      condition: 'rain',
      share: 'half',
      computedAt: COMPUTED_AT,
    })
  })

  it('Given no condition reaching half, should fall through to scattered', () => {
    expect(summarise([reading('clear', 35), reading('cloud', 34), reading('rain', 31)])).toEqual({
      condition: 'scattered',
      computedAt: COMPUTED_AT,
    })
  })

  it('Given scattered, should omit the share rather than send a null one', () => {
    const summary = summarise([reading('clear', 35), reading('cloud', 34), reading('rain', 31)])

    expect(summary).not.toBeNull()
    expect(Object.keys(summary ?? {})).toEqual(['condition', 'computedAt'])
  })

  it('Given mist at a plurality short of most, should refuse half and read scattered', () => {
    expect(summarise([reading('mist', 45), reading('cloud', 35), reading('clear', 20)])).toEqual({
      condition: 'scattered',
      computedAt: COMPUTED_AT,
    })
  })

  it('Given snow at a plurality short of most, should refuse half and read scattered', () => {
    expect(summarise([reading('snow', 50), reading('cloud', 30), reading('clear', 20)])).toEqual({
      condition: 'scattered',
      computedAt: COMPUTED_AT,
    })
  })

  it('Given mist over most of the room, should say mist', () => {
    expect(summarise([reading('mist', 70), reading('cloud', 20), reading('clear', 10)])).toEqual({
      condition: 'mist',
      share: 'most',
      computedAt: COMPUTED_AT,
    })
  })

  it('Given snow over most of the room, should say snow', () => {
    expect(summarise([reading('snow', 80), reading('cloud', 10), reading('clear', 10)])).toEqual({
      condition: 'snow',
      share: 'most',
      computedAt: COMPUTED_AT,
    })
  })

  it('Given fewer described cells than the distinct-cells floor, should return null even with a crowd in them', () => {
    const readings = Array.from({ length: MIN_DISTINCT_CELLS - 1 }, () => reading('clear', 5_000))

    expect(summarise(readings)).toBeNull()
  })

  it('Given exactly the distinct-cells floor, should speak', () => {
    const readings = Array.from({ length: MIN_DISTINCT_CELLS }, () => reading('clear', 100))

    expect(summarise(readings)?.condition).toBe('clear')
  })

  it('Given fewer described users than the located-users floor, should return null', () => {
    const readings = Array.from({ length: MIN_DISTINCT_CELLS }, () => reading('clear', 1))
    expect(readings.length * 1).toBeLessThan(MIN_LOCATED_USERS)

    expect(summarise(readings)).toBeNull()
  })

  it('Given described users below the coverage floor, should return null rather than a smaller-sounding truth', () => {
    const readings = [reading('clear', 30), reading('clear', 20), reading('cloud', 19)]

    expect(summarise(readings, 100)).toBeNull()
  })

  it('Given coverage exactly at the floor, should speak', () => {
    const readings = [reading('clear', 30), reading('clear', 20), reading('cloud', 20)]

    expect(summarise(readings, 100)?.condition).toBe('clear')
  })

  it('Given no readings at all, should return null', () => {
    expect(summarise([], 100)).toBeNull()
  })

  it('Given no located users, should return null rather than divide by an empty room', () => {
    expect(summarise([reading('clear', 10), reading('clear', 10), reading('clear', 10)], 0)).toBeNull()
  })

  it('Given two conditions tied at the top, should resolve deterministically so the global row does not flicker', () => {
    const readings = [reading('cloud', 50), reading('clear', 50), reading('rain', 20)]

    expect(summarise(readings)).toEqual(summarise([...readings].reverse()))
  })
})
