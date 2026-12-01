import { describe, expect, it } from 'vitest'
import { OUTBOUND_COORD_GRID_DEG, snapToGrid } from '@tides/models'
import {
  cityOf,
  distanceKm,
  isSameCell,
  PLACE_SAME_CELL_KM,
  LABEL_CACHE_GRID_DEG,
  roundCoords,
} from './place-label'

const BARCELONA = { latitude: 41.3874, longitude: 2.1686 }
const BADALONA = { latitude: 41.4502, longitude: 2.2472 }
const PALMA = { latitude: 39.5696, longitude: 2.6502 }

describe('[cityOf]', () => {
  it('Given a "City, Country" label, should keep only the city', () => {
    expect(cityOf('Barcelona, Spain')).toBe('Barcelona')
  })

  it('Given a label with no comma, should keep the whole label', () => {
    expect(cityOf('Barcelona')).toBe('Barcelona')
  })

  it('Given a multi-comma label, should cut at the first comma', () => {
    expect(cityOf("L'Hospitalet de Llobregat, Catalonia, Spain")).toBe(
      "L'Hospitalet de Llobregat",
    )
  })

  it('Given a label that is only a country separator, should return an empty city', () => {
    expect(cityOf(', Spain')).toBe('')
  })
})

describe('[distanceKm]', () => {
  it('Given the same point, should measure zero', () => {
    expect(distanceKm(BARCELONA, BARCELONA)).toBe(0)
  })

  it('Given two points in the same metropolitan area, should measure well beyond a cell', () => {
    expect(distanceKm(BARCELONA, BADALONA)).toBeGreaterThan(PLACE_SAME_CELL_KM)
  })

  it('Given two points across the sea, should measure far outside a cell', () => {
    expect(distanceKm(BARCELONA, PALMA)).toBeGreaterThan(200)
  })
})

describe('[isSameCell]', () => {
  it('Given two fixes a few hundred metres apart, should treat them as the same cell', () => {
    expect(isSameCell(BARCELONA, { latitude: BARCELONA.latitude + 0.003, longitude: BARCELONA.longitude })).toBe(true)
  })

  it('Given two towns in one metropolitan area, should treat them as different cells', () => {
    expect(isSameCell(BARCELONA, BADALONA)).toBe(false)
  })

  it('Given a point just beyond the cell, should treat it as a different cell', () => {
    const justBeyond = {
      latitude: BARCELONA.latitude + (PLACE_SAME_CELL_KM + 0.2) / 111,
      longitude: BARCELONA.longitude,
    }
    expect(isSameCell(BARCELONA, justBeyond)).toBe(false)
  })
})

describe('[roundCoords]', () => {
  it('Given the on-device label cache, should keep its own 0.01 grain apart from the 0.03 outbound grid', () => {
    expect(LABEL_CACHE_GRID_DEG).toBe(0.01)
    expect(LABEL_CACHE_GRID_DEG).toBeLessThan(OUTBOUND_COORD_GRID_DEG)
    expect(roundCoords({ latitude: 41.3874, longitude: 2.1686 })).toEqual({
      latitude: 41.39,
      longitude: 2.17,
    })
    expect(roundCoords({ latitude: 41.3874, longitude: 2.1686 })).not.toEqual({
      latitude: snapToGrid(41.3874),
      longitude: snapToGrid(2.1686),
    })
  })

  it('Given a precise fix, should drop precision below the cache grain', () => {
    expect(roundCoords({ latitude: 41.387412, longitude: 2.168612 })).toEqual({
      latitude: 41.39,
      longitude: 2.17,
    })
  })
})
