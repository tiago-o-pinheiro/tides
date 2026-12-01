import { describe, expect, it } from 'vitest'
import { getNatalChart, type NatalChart } from '@tides/astro'
import { snapToGrid } from '@tides/models'

const BIRTH_DATE = new Date('1990-04-12T00:00:00.000Z')
const BIRTH_TIME = { hour: 9, minute: 30 }

const PLACES = [
  { name: 'Barcelona', lat: 41.387412, lng: 2.168612 },
  { name: 'Madrid', lat: 40.416775, lng: -3.70379 },
  { name: 'Sao Paulo', lat: -23.55049, lng: -46.63331 },
  { name: 'Lisbon', lat: 38.722252, lng: -9.139337 },
  { name: 'London', lat: 51.507351, lng: -0.127758 },
  { name: 'Helsinki', lat: 60.1699, lng: 24.9384 },
] as const

const chartAt = (lat: number, lng: number): NatalChart =>
  getNatalChart({ birthDate: BIRTH_DATE, birthTime: BIRTH_TIME, birthLocation: { lat, lng } })

const angularDistance = (first: number, second: number): number => {
  const raw = Math.abs(first - second) % 360
  return Math.min(raw, 360 - raw)
}

describe('[natal chart] a position moved onto the 0.03 grid', () => {
  for (const place of PLACES) {
    it(`Given ${place.name}, should keep every house cusp within a tenth of a degree and every planet's house unchanged`, () => {
      const exact = chartAt(place.lat, place.lng)
      const snapped = chartAt(snapToGrid(place.lat), snapToGrid(place.lng))

      const cuspShifts = (exact.houseCusps ?? []).map((cusp, index) =>
        angularDistance(cusp, snapped.houseCusps?.[index] ?? Number.NaN),
      )
      expect(Math.max(...cuspShifts)).toBeLessThan(0.1)
      expect(snapped.housesReliable).toBe(true)
      expect(snapped.angles?.asc.sign).toBe(exact.angles?.asc.sign)
      expect(snapped.angles?.mc.sign).toBe(exact.angles?.mc.sign)
      for (const [key, position] of Object.entries(exact.positions)) {
        expect(snapped.positions[key as keyof typeof snapped.positions]?.sign).toBe(position.sign)
      }
    })
  }
})
