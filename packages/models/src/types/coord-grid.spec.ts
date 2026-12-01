import { describe, expect, it } from 'vitest'
import { OUTBOUND_COORD_GRID_DEG, snapToGrid } from './coord-grid'

const KM_PER_DEGREE = 111.32

const cellAreaKm2 = (latitude: number): number =>
  OUTBOUND_COORD_GRID_DEG *
  KM_PER_DEGREE *
  OUTBOUND_COORD_GRID_DEG *
  KM_PER_DEGREE *
  Math.cos((latitude * Math.PI) / 180)

describe('[snapToGrid]', () => {
  it('Given the shared grid, should be 0.03 degrees', () => {
    expect(OUTBOUND_COORD_GRID_DEG).toBe(0.03)
  })

  it('Given a precise fix, should snap to the nearest multiple without float residue', () => {
    expect(snapToGrid(41.387412)).toBe(41.4)
    expect(snapToGrid(2.168612)).toBe(2.16)
    expect(snapToGrid(-23.55049)).toBe(-23.55)
    expect(snapToGrid(-46.63331)).toBe(-46.62)
  })

  it('Given a value exactly between two grid points, should round half up', () => {
    expect(snapToGrid(0.015)).toBe(0.03)
    expect(snapToGrid(0.0149)).toBe(0)
  })

  it('Given a value already on the grid, should leave it unchanged', () => {
    expect(snapToGrid(39.57)).toBe(39.57)
    expect(snapToGrid(snapToGrid(41.387412))).toBe(snapToGrid(41.387412))
  })

  it('Given zero and values that round to zero, should never produce negative zero', () => {
    expect(Object.is(snapToGrid(0), 0)).toBe(true)
    expect(Object.is(snapToGrid(-0.001), 0)).toBe(true)
  })

  it('Given the coordinate limits, should stay inside them', () => {
    expect(snapToGrid(90)).toBe(90)
    expect(snapToGrid(-90)).toBe(-90)
    expect(snapToGrid(89.999)).toBe(90)
    expect(snapToGrid(180)).toBe(180)
    expect(snapToGrid(-179.999)).toBe(-180)
  })

  it('Given any point, should never move it by more than half a cell on either axis', () => {
    for (const degrees of [41.387412, -73.9857, 60.1699, 0.0001, -0.0149, 179.98]) {
      expect(Math.abs(snapToGrid(degrees) - degrees)).toBeLessThanOrEqual(
        OUTBOUND_COORD_GRID_DEG / 2 + 1e-9,
      )
    }
  })

  it('Given the Play 3 km2 floor, should keep every cell at or above it up to 70 degrees and at 60N', () => {
    for (const latitude of [0, 23.5, 41.4, 51.5, 53.3, 55.7, 60, 69.6]) {
      expect(cellAreaKm2(latitude)).toBeGreaterThanOrEqual(3)
    }
    expect(cellAreaKm2(60)).toBeCloseTo(5.6, 1)
  })

  it('Given 60N, should snap longitude and latitude to the same fixed grid as at the equator', () => {
    expect(snapToGrid(60.1699)).toBe(60.18)
    expect(snapToGrid(24.9384)).toBe(24.93)
  })

  it('Given every grid point on both axes, should return the six-decimal value Postgres ROUND(..., 6) yields, with no float noise', () => {
    for (let step = -6000; step <= 6000; step += 1) {
      const sqlValue = Number((Math.round(step * 0.03 * 1e6) / 1e6).toFixed(6))
      const snapped = snapToGrid(step * 0.03 + 0.004)
      expect(snapped).toBe(sqlValue)
      expect(String(snapped).split('.')[1]?.length ?? 0).toBeLessThanOrEqual(6)
    }
    expect(snapToGrid(41.387412)).toBe(41.4)
    expect(String(snapToGrid(41.387412))).toBe('41.4')
  })
})
