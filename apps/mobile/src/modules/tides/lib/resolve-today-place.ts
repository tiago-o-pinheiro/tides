import * as Location from 'expo-location'
import { LIVE_ANCHOR_MAX_FIX_AGE_MS } from '@tides/models'
import { placeLabelCache } from '../../../core/services/cache'
import { type LiveCoordsRead } from './live-coords'
import {
  cityOf,
  isSameCell,
  roundCoords,
  type PlaceCoords,
  type PlaceFreshness,
  type ResolvedPlace,
  type SavedPlace,
} from './place-label'

export const PLACE_LABEL_CACHE_LIMIT = 8

export type {
  PlaceFreshness,
  PlaceSource,
  ResolvedPlace,
  SavedPlace,
} from './place-label'

const freshnessOf = (fixAgeMs: number): PlaceFreshness =>
  fixAgeMs <= LIVE_ANCHOR_MAX_FIX_AGE_MS ? 'fresh' : 'stale'

const readCachedLabel = (coords: PlaceCoords): string | null => {
  const cached = placeLabelCache.read()
  if (!cached) return null
  const match = cached.entries.find((entry) => isSameCell(entry, coords))
  return match?.label ?? null
}

export const rememberPlaceLabel = (coords: PlaceCoords, label: string): void => {
  const rounded = roundCoords(coords)
  const previous = placeLabelCache.read()?.entries ?? []
  const kept = previous.filter((entry) => !isSameCell(entry, rounded))
  placeLabelCache.write({
    entries: [{ ...rounded, label }, ...kept].slice(0, PLACE_LABEL_CACHE_LIMIT),
  })
}

const geocodeCity = async (coords: PlaceCoords): Promise<string | null> => {
  try {
    const [nearest] = await Location.reverseGeocodeAsync(coords)
    if (!nearest) return null
    const city = nearest.city ?? nearest.subregion ?? nearest.region
    const trimmed = city?.trim()
    return trimmed ? trimmed : null
  } catch {
    return null
  }
}

const resolveLiveLabel = async (coords: PlaceCoords): Promise<string | null> => {
  const cached = readCachedLabel(coords)
  if (cached) return cached
  const geocoded = await geocodeCity(coords)
  if (!geocoded) return null
  rememberPlaceLabel(coords, geocoded)
  return geocoded
}

export const savedPlaceOf = (saved: SavedPlace): ResolvedPlace | null => {
  if (!saved.label) return null
  const city = cityOf(saved.label)
  return city ? { label: city, source: 'saved', freshness: 'stale' } : null
}

export const resolvePlaceFrom = async (
  live: LiveCoordsRead,
  saved: SavedPlace,
): Promise<ResolvedPlace | null> => {
  try {
    if (live.status === 'live') {
      const label = await resolveLiveLabel(live)
      return label
        ? { label, source: 'live', freshness: freshnessOf(live.ageMs) }
        : null
    }
    return savedPlaceOf(saved)
  } catch {
    return null
  }
}
