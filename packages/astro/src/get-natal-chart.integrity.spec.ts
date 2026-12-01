import { describe, it, expect, afterEach, vi } from 'vitest'
import { createRequire } from 'module'

type LibHoroscopeInstance = {
  CelestialBodies?: unknown
  Houses?: unknown
  Ascendant?: unknown
  Midheaven?: unknown
}

type LibModule = {
  Origin: new (args: unknown) => unknown
  Horoscope: new (args: unknown) => LibHoroscopeInstance
}

let horoscopeShapeOverride: Record<string, unknown> | null = null

const setHoroscopeShape = (shape: Record<string, unknown>) => {
  horoscopeShapeOverride = shape
}

vi.mock('circular-natal-horoscope-js', () => {
  const real = createRequire(import.meta.url)('circular-natal-horoscope-js') as LibModule

  class Horoscope implements LibHoroscopeInstance {
    CelestialBodies?: unknown
    Houses?: unknown
    Ascendant?: unknown
    Midheaven?: unknown
    constructor(args: unknown) {
      if (horoscopeShapeOverride) {
        Object.assign(this, horoscopeShapeOverride)
        return
      }
      const realInstance = new real.Horoscope(args)
      this.CelestialBodies = realInstance.CelestialBodies
      this.Houses = realInstance.Houses
      this.Ascendant = realInstance.Ascendant
      this.Midheaven = realInstance.Midheaven
    }
  }

  return { Origin: real.Origin, Horoscope }
})

import { getNatalChart } from './get-natal-chart'

const body = (sign: string, deg: number) => ({
  Sign: { label: sign },
  ChartPosition: { Ecliptic: { DecimalDegrees: deg } },
})

const fullBodies = () => ({
  sun: body('Aries', 5),
  moon: body('Taurus', 10),
  mercury: body('Aries', 12),
  venus: body('Pisces', 20),
  mars: body('Gemini', 8),
  jupiter: body('Capricorn', 4),
  saturn: body('Aquarius', 15),
  uranus: body('Aries', 22),
  neptune: body('Virgo', 14),
  pluto: body('Cancer', 26),
})

const fullHouses = () => {
  return Array.from({ length: 12 }, (_, i) => ({
    id: i + 1,
    ChartPosition: {
      StartPosition: { Ecliptic: { DecimalDegrees: i * 30 } },
    },
  }))
}

const SAGAN_INPUT = {
  birthDate: new Date('1934-11-09'),
  birthTime: { hour: 17, minute: 5 },
  birthLocation: { lat: 40.7128, lng: -74.006 },
}

describe('[getNatalChart] chartIntegrity', () => {
  afterEach(() => {
    horoscopeShapeOverride = null
  })

  it('Given a successful read of all seven bodies, should return chartIntegrity: "ok"', () => {
    setHoroscopeShape({
      CelestialBodies: fullBodies(),
      Houses: fullHouses(),
      Ascendant: body('Aries', 0),
      Midheaven: body('Capricorn', 0),
    })

    const chart = getNatalChart(SAGAN_INPUT)
    expect(chart.chartIntegrity).toBe('ok')
    for (const key of [
      'sun',
      'moon',
      'mercury',
      'venus',
      'mars',
      'jupiter',
      'saturn',
    ] as const) {
      expect(chart.positions[key].uncertain).toBe(false)
    }
  })

  it('Given a body that fails to read, should fail closed', () => {
    const bodies = fullBodies() as Record<string, unknown>
    delete bodies.mars
    setHoroscopeShape({
      CelestialBodies: bodies,
      Houses: fullHouses(),
      Ascendant: body('Aries', 0),
      Midheaven: body('Capricorn', 0),
    })

    expect(() => getNatalChart(SAGAN_INPUT)).toThrow()
  })

  it('copies true and false retrograde flags without inventing one for luminaries', () => {
    const bodies = {
      ...fullBodies(),
      mercury: { ...body('Aries', 12), isRetrograde: true },
      venus: { ...body('Pisces', 20), isRetrograde: false },
    }
    setHoroscopeShape({
      CelestialBodies: bodies,
      Houses: fullHouses(),
      Ascendant: body('Aries', 0),
      Midheaven: body('Capricorn', 0),
    })

    const chart = getNatalChart(SAGAN_INPUT)
    expect(chart.positions.mercury.retrograde).toBe(true)
    expect(chart.positions.venus.retrograde).toBe(false)
    expect(chart.positions.sun).not.toHaveProperty('retrograde')
    expect(chart.positions.moon).not.toHaveProperty('retrograde')
  })

  it('Given a body with malformed data (missing ecliptic degrees), should treat as a read failure', () => {
    const bodies = fullBodies() as Record<string, unknown>
    bodies.venus = { Sign: { label: 'Pisces' } }
    setHoroscopeShape({
      CelestialBodies: bodies,
      Houses: fullHouses(),
      Ascendant: body('Aries', 0),
      Midheaven: body('Capricorn', 0),
    })

    expect(() => getNatalChart(SAGAN_INPUT)).toThrow()
  })

  it('Given the lib returns no CelestialBodies at all, should fail closed', () => {
    setHoroscopeShape({
      Houses: fullHouses(),
    })

    expect(() => getNatalChart(SAGAN_INPUT)).toThrow()
  })
})
