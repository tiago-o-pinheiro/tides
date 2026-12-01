export const PLACE_SAME_CELL_KM = 1

export const LABEL_CACHE_GRID_DEG = 0.01

const LABEL_CACHE_PRECISION_DIGITS = 2

const roundToLabelCacheGrid = (degrees: number): number =>
  Number((Math.round(degrees / LABEL_CACHE_GRID_DEG) * LABEL_CACHE_GRID_DEG).toFixed(LABEL_CACHE_PRECISION_DIGITS))

const EARTH_RADIUS_KM = 6371

export type PlaceCoords = { latitude: number; longitude: number }

export type PlaceSource = 'live' | 'saved'

export type PlaceFreshness = 'fresh' | 'stale'

export type ResolvedPlace = {
  label: string
  source: PlaceSource
  freshness: PlaceFreshness
}

export type SavedPlace = {
  label: string | null
  latitude: number | null
  longitude: number | null
}

const toRadians = (degrees: number): number => (degrees * Math.PI) / 180

export const cityOf = (label: string): string => {
  const commaIndex = label.indexOf(',')
  const city = commaIndex === -1 ? label : label.slice(0, commaIndex)
  return city.trim()
}

export const distanceKm = (from: PlaceCoords, to: PlaceCoords): number => {
  const deltaLat = toRadians(to.latitude - from.latitude)
  const deltaLng = toRadians(to.longitude - from.longitude)
  const fromLat = toRadians(from.latitude)
  const toLat = toRadians(to.latitude)
  const chord =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(fromLat) * Math.cos(toLat) * Math.sin(deltaLng / 2) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(chord)))
}

export const isSameCell = (from: PlaceCoords, to: PlaceCoords): boolean =>
  distanceKm(from, to) <= PLACE_SAME_CELL_KM

export const sameCityName = (first: string, second: string): boolean =>
  first.localeCompare(second, undefined, { sensitivity: 'base' }) === 0

export const roundCoords = (coords: PlaceCoords): PlaceCoords => ({
  latitude: roundToLabelCacheGrid(coords.latitude),
  longitude: roundToLabelCacheGrid(coords.longitude),
})
