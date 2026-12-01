import { Origin, Horoscope } from 'circular-natal-horoscope-js'

type LibPoint = {
  ChartPosition?: { Ecliptic?: { DecimalDegrees?: number } }
}

const isFiniteNum = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v)

export const getMeanNode = (date: Date): number | null => {
  const origin = new Origin({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth(),
    date: date.getUTCDate(),
    hour: date.getUTCHours(),
    minute: date.getUTCMinutes(),
    latitude: 0,
    longitude: 0,
  })

  const horoscope = new Horoscope({
    origin,
    houseSystem: 'placidus',
    zodiac: 'tropical',
    aspectPoints: [],
    aspectWithPoints: [],
    aspectTypes: [],
  })

  const pointsAny = (horoscope as { CelestialPoints?: unknown }).CelestialPoints
  if (!pointsAny || typeof pointsAny !== 'object') return null
  const points = pointsAny as Record<string, unknown>
  const raw = points.northnode
  if (!raw || typeof raw !== 'object') return null
  const lonRaw = (raw as LibPoint).ChartPosition?.Ecliptic?.DecimalDegrees
  if (!isFiniteNum(lonRaw)) return null
  return ((lonRaw % 360) + 360) % 360
}
