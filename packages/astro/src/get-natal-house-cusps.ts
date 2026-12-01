import { Origin, Horoscope } from 'circular-natal-horoscope-js'
import type { GetNatalChartInput } from './get-natal-chart'
import { areHouseCuspsMonotonic } from './are-house-cusps-monotonic'

const isFiniteNum = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v)

type LibHouse = {
  ChartPosition?: {
    StartPosition?: { Ecliptic?: { DecimalDegrees?: number } }
  }
}

export const getNatalHouseCusps = (
  input: GetNatalChartInput,
): number[] | null => {
  if (input.birthTime === undefined) return null

  const { birthDate, birthTime, birthLocation } = input
  const origin = new Origin({
    year: birthDate.getUTCFullYear(),
    month: birthDate.getUTCMonth(),
    date: birthDate.getUTCDate(),
    hour: birthTime.hour,
    minute: birthTime.minute,
    latitude: birthLocation.lat,
    longitude: birthLocation.lng,
  })

  const horoscope = new Horoscope({
    origin,
    houseSystem: 'placidus',
    zodiac: 'tropical',
    aspectPoints: [],
    aspectWithPoints: [],
    aspectTypes: [],
  })

  const housesRaw = (horoscope as { Houses?: unknown }).Houses
  if (!Array.isArray(housesRaw) || housesRaw.length !== 12) return null

  const cusps: number[] = []
  for (const h of housesRaw) {
    const start = (h as LibHouse)?.ChartPosition?.StartPosition?.Ecliptic
      ?.DecimalDegrees
    if (!isFiniteNum(start)) return null
    cusps.push(((start % 360) + 360) % 360)
  }
  return areHouseCuspsMonotonic(cusps) ? cusps : null
}
