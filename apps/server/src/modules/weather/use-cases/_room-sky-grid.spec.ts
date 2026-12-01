import { describe, expect, it } from 'vitest'
import { CELL_DEGREES, CLEAR_CLOUD_COVER_PCT } from '../../../services/weather/room-sky.config'
import { roomSkyCellCentre, roomSkyCellCondition } from './_room-sky-grid'

const cellOf = (lat: number, lng: number) => ({
  latCell: Math.floor(lat / CELL_DEGREES),
  lngCell: Math.floor(lng / CELL_DEGREES),
})

describe('[roomSkyCellCentre]', () => {
  it('Given a northern-eastern coordinate, should return the centre of its half-degree square', () => {
    expect(roomSkyCellCentre(cellOf(41.3874, 2.1686))).toEqual({ lat: 41.25, lng: 2.25 })
  })

  it('Given a negative coordinate, should return a centre inside that same cell', () => {
    expect(roomSkyCellCentre(cellOf(-1.4558, -48.5044))).toEqual({ lat: -1.25, lng: -48.75 })
  })

  it('Given two coordinates under fifty-five kilometres apart, should place them in one cell', () => {
    expect(cellOf(41.3874, 2.1686)).toEqual(cellOf(41.2, 2.4))
  })

  it('Given the same cell twice, should return the same coordinate so the weather cache key is stable', () => {
    expect(roomSkyCellCentre({ latCell: -69, lngCell: -119 })).toEqual(
      roomSkyCellCentre({ latCell: -69, lngCell: -119 }),
    )
  })
})

describe('[roomSkyCellCondition]', () => {
  it('Given a clear code under the cloud ceiling, should read clear', () => {
    expect(roomSkyCellCondition(0, CLEAR_CLOUD_COVER_PCT - 1)).toBe('clear')
    expect(roomSkyCellCondition(1, 0)).toBe('clear')
  })

  it('Given a clear code at or over the cloud ceiling, should read cloud', () => {
    expect(roomSkyCellCondition(0, CLEAR_CLOUD_COVER_PCT)).toBe('cloud')
    expect(roomSkyCellCondition(1, 90)).toBe('cloud')
  })

  it('Given a clear code with no cloud reading, should not claim clear', () => {
    expect(roomSkyCellCondition(0, null)).toBe('cloud')
  })

  it('Given a cloud code, should read cloud whatever the cloud percentage says', () => {
    expect(roomSkyCellCondition(2, 0)).toBe('cloud')
    expect(roomSkyCellCondition(3, 100)).toBe('cloud')
  })

  it('Given a fog code, should read mist', () => {
    expect(roomSkyCellCondition(45, 100)).toBe('mist')
    expect(roomSkyCellCondition(48, 100)).toBe('mist')
  })

  it('Given drizzle, rain or showers, should read rain', () => {
    expect(roomSkyCellCondition(51, 100)).toBe('rain')
    expect(roomSkyCellCondition(63, 100)).toBe('rain')
    expect(roomSkyCellCondition(81, 100)).toBe('rain')
  })

  it('Given a thunderstorm code, should read rain — the wire has no storm and the room is standing in it', () => {
    expect(roomSkyCellCondition(95, 100)).toBe('rain')
    expect(roomSkyCellCondition(96, 100)).toBe('rain')
    expect(roomSkyCellCondition(99, 100)).toBe('rain')
  })

  it('Given snow or snow showers, should read snow', () => {
    expect(roomSkyCellCondition(71, 100)).toBe('snow')
    expect(roomSkyCellCondition(77, 100)).toBe('snow')
    expect(roomSkyCellCondition(86, 100)).toBe('snow')
  })

  it('Given no readable code, should return null so the cell leaves the room undescribed', () => {
    expect(roomSkyCellCondition(null, 10)).toBeNull()
    expect(roomSkyCellCondition(4, 10)).toBeNull()
  })
})
