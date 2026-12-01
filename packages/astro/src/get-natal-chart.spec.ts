import { describe, expect, it } from 'vitest'
import { getNatalChart, getNatalChartFromBirthData } from './get-natal-chart'

const SAGAN_NYC = {
  birthDate: new Date('1934-11-09T00:00:00.000Z'),
  birthTime: { hour: 17, minute: 5 },
  birthLocation: { lat: 40.7128, lng: -74.006 },
}

const TROMSO = {
  birthDate: new Date('1980-06-21T00:00:00.000Z'),
  birthTime: { hour: 3, minute: 0 },
  birthLocation: { lat: 69.65, lng: 18.96 },
}

describe('[getNatalChart]', () => {
  it('Given complete birth data, should produce one reliable full chart', () => {
    const chart = getNatalChart(SAGAN_NYC)

    expect(chart.tier).toBe('full')
    expect(chart.housesReliable).toBe(true)
    expect(chart.chartIntegrity).toBe('ok')
    expect(chart.cuspUncertainBodies).toEqual([])
    expect(chart.angles).not.toBeNull()
    expect(chart.houseCusps).toHaveLength(12)

    for (const position of Object.values(chart.positions)) {
      expect(position.sign.length).toBeGreaterThan(0)
      expect(position.degreeInSign).toBeGreaterThanOrEqual(0)
      expect(position.degreeInSign).toBeLessThan(30)
      expect(position.house).toBeGreaterThanOrEqual(1)
      expect(position.house).toBeLessThanOrEqual(12)
      expect(position.uncertain).toBe(false)
    }
  })

  it('Given missing time or a fallback place, should refuse to manufacture a partial chart', () => {
    expect(() =>
      getNatalChart({
        birthDate: SAGAN_NYC.birthDate,
        birthLocation: SAGAN_NYC.birthLocation,
      }),
    ).toThrow()
    expect(() => getNatalChart({ ...SAGAN_NYC, birthLocationIsFallback: true })).toThrow()
  })

  it('Given invalid clock or coordinates, should fail closed', () => {
    expect(() => getNatalChart({ ...SAGAN_NYC, birthTime: { hour: 24, minute: 0 } })).toThrow()
    expect(() =>
      getNatalChart({ ...SAGAN_NYC, birthLocation: { lat: 91, lng: 0 } }),
    ).toThrow()
  })

  it('Given a polar Placidus failure, should refuse a misleading full chart', () => {
    expect(() => getNatalChart(TROMSO)).toThrow(/Placidus houses could not be resolved reliably/)
    expect(getNatalChartFromBirthData({
      birthDate: '1980-06-21', birthTime: '03:00',
      birthPlace: 'Tromsø, Norway', birthPlaceLat: 69.65, birthPlaceLng: 18.96,
    })).toBeNull()
  })

  it('Given a complete persisted package, should build a full chart', () => {
    const chart = getNatalChartFromBirthData({
      birthDate: '1934-11-09',
      birthTime: '17:05',
      birthPlace: 'New York, United States',
      birthPlaceLat: 40.7128,
      birthPlaceLng: -74.006,
    })

    expect(chart?.tier).toBe('full')
    expect(chart?.housesReliable).toBe(true)
  })

  it('Given an incomplete persisted package, should return no chart', () => {
    expect(
      getNatalChartFromBirthData({
        birthDate: '1934-11-09',
        birthTime: null,
        birthPlace: 'New York, United States',
        birthPlaceLat: 40.7128,
        birthPlaceLng: -74.006,
      }),
    ).toBeNull()
  })
})
