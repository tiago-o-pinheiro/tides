import type { AspectNatalTarget, PlanetKey } from '@tides/astro'
import type { InsightType } from '../../types'

const FREE_TRANSIT_PLANETS: ReadonlySet<PlanetKey> = new Set<PlanetKey>([
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
])

const FREE_NATAL_PLANET_KEYS: ReadonlySet<PlanetKey> = new Set<PlanetKey>([
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
])

const FREE_NATAL_ANGLE_KEYS: ReadonlySet<string> = new Set(['asc', 'mc'])

export const isAspectFreeTier = (
  transitPlanet: PlanetKey,
  natalTarget: AspectNatalTarget,
): boolean => {
  if (!FREE_TRANSIT_PLANETS.has(transitPlanet)) return false
  if (natalTarget.kind === 'planet') {
    return FREE_NATAL_PLANET_KEYS.has(natalTarget.key)
  }
  return FREE_NATAL_ANGLE_KEYS.has(natalTarget.key)
}

const NATAL_ONLY_FAMILIES: ReadonlySet<InsightType> = new Set<InsightType>([
  'transit-aspect-to-natal',
])

export const surfacesForFree = (family: InsightType): boolean =>
  !NATAL_ONLY_FAMILIES.has(family)
