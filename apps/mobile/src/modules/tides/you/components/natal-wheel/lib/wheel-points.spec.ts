import { describe, expect, it } from 'vitest'
import {
  SIGN_BOUNDARY_LONGITUDES,
  SIGN_MIDPOINT_LONGITUDES,
  wheelPoint,
} from './wheel-points'

const SIZE = 200
const CENTRE = SIZE / 2

const round = (value: number): number => Math.round(value * 100) / 100

describe('[wheelPoint]', () => {
  it('Given the orienting longitude, should seat it at screen-left where the ascendant belongs', () => {
    const at = wheelPoint({ size: SIZE, orientation: 255.75 }, 255.75, 1)

    expect(round(at.x)).toBe(0)
    expect(round(at.y)).toBe(CENTRE)
  })

  it('Given longitude rises counterclockwise from the ascendant, should carry a quarter turn down to the nadir', () => {
    const at = wheelPoint({ size: SIZE, orientation: 0 }, 90, 1)

    expect(round(at.x)).toBe(CENTRE)
    expect(round(at.y)).toBe(SIZE)
  })

  it('Given a midheaven a quarter turn behind the ascendant, should raise it to the top of the wheel', () => {
    const at = wheelPoint({ size: SIZE, orientation: 255.75 }, 165.75, 1)

    expect(round(at.x)).toBe(CENTRE)
    expect(round(at.y)).toBe(0)
  })

  it('Given the opposite longitude, should land opposite the orienting point', () => {
    const at = wheelPoint({ size: SIZE, orientation: 30 }, 210, 1)

    expect(round(at.x)).toBe(SIZE)
    expect(round(at.y)).toBe(CENTRE)
  })

  it('Given a negative fraction, should reflect through the centre so one segment draws a whole axis', () => {
    const frame = { size: SIZE, orientation: 0 }
    const out = wheelPoint(frame, 17, 0.8)
    const back = wheelPoint(frame, 17, -0.8)

    expect(round(out.x + back.x)).toBe(SIZE)
    expect(round(out.y + back.y)).toBe(SIZE)
  })

  it('Given the centre, should place a zero fraction on it whatever the longitude', () => {
    const at = wheelPoint({ size: SIZE, orientation: 123 }, 47, 0)

    expect(round(at.x)).toBe(CENTRE)
    expect(round(at.y)).toBe(CENTRE)
  })
})

describe('[sign longitudes]', () => {
  it('Given twelve signs, should mark every boundary and every midpoint once', () => {
    expect(SIGN_BOUNDARY_LONGITUDES).toEqual([
      0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330,
    ])
    expect(SIGN_MIDPOINT_LONGITUDES).toEqual([
      15, 45, 75, 105, 135, 165, 195, 225, 255, 285, 315, 345,
    ])
  })
})
