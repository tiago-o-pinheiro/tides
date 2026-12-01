import type { NatalChart, PlanetKey, TransitInHouse } from './types'
import type { TransitAbsLongitudes } from './get-aspects'
import { areHouseCuspsMonotonic } from './are-house-cusps-monotonic'

const PLANET_KEYS: readonly PlanetKey[] = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
] as const

export type GetTransitsInHousesOptions = {
  natalHouseCusps?: number[]
}

const houseForLongitude = (
  longitude: number,
  cuspStarts: number[],
): number | null => {
  if (cuspStarts.length !== 12) return null
  const lon = ((longitude % 360) + 360) % 360
  for (let i = 0; i < 12; i++) {
    const start = cuspStarts[i]
    const end = cuspStarts[(i + 1) % 12]
    if (start === undefined || end === undefined) return null
    const inHouse =
      end > start ? lon >= start && lon < end : lon >= start || lon < end
    if (inHouse) return i + 1
  }
  return null
}

export const getTransitsInHouses = (
  natalChart: NatalChart,
  transitPositions: TransitAbsLongitudes,
  options?: GetTransitsInHousesOptions,
): TransitInHouse[] => {
  if (!natalChart.housesReliable) return []
  if (!options?.natalHouseCusps || !areHouseCuspsMonotonic(options.natalHouseCusps))
    return []

  const cusps = options.natalHouseCusps.map((c) => ((c % 360) + 360) % 360)

  const out: TransitInHouse[] = []
  for (const key of PLANET_KEYS) {
    const lon = transitPositions[key]
    if (typeof lon !== 'number' || !Number.isFinite(lon)) continue
    const house = houseForLongitude(lon, cusps)
    if (house !== null) {
      out.push({ transitPlanet: key, natalHouse: house })
    }
  }
  return out
}
