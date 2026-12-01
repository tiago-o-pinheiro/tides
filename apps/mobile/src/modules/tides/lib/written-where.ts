import { sunLightBucket } from '@tides/astro'
import { type Models, PLACE_LABEL_MAX_LENGTH } from '@tides/models'
import type { WeatherAnchor } from './live-coords'
import type { ResolvedPlace } from './place-label'

export type WrittenWhere = {
  lightBucket?: Models.SunLightBucket
  placeLabel?: string
}

const livePlaceLabelOf = (place: ResolvedPlace | null): string | null => {
  if (place?.source !== 'live') return null
  const label = place.label.trim().slice(0, PLACE_LABEL_MAX_LENGTH).trim()
  return label.length > 0 ? label : null
}

/**
 * Computed at capture from the entry's own live fix, never at replay: an entry written
 * offline at dusk and synced at night is still a dusk entry.
 */
export const writtenWhereOf = (
  anchor: WeatherAnchor,
  place: ResolvedPlace | null,
  capturedAt: string,
): WrittenWhere => {
  const lightBucket = sunLightBucket(new Date(capturedAt), anchor.weatherLat, anchor.weatherLng)
  const placeLabel = livePlaceLabelOf(place)
  return {
    ...(lightBucket !== null ? { lightBucket } : {}),
    ...(placeLabel !== null ? { placeLabel } : {}),
  }
}
