import { snapToGrid } from '@tides/models'

const OUTBOUND_COORD_FIELDS = [
  'weatherLat',
  'weatherLng',
  'placeLat',
  'placeLng',
  'locationLat',
  'locationLng',
  'birthPlaceLat',
  'birthPlaceLng',
] as const

export const withOutboundCoords = <T extends object>(body: T): T => {
  const rounded: Record<string, unknown> = Object.fromEntries(Object.entries(body))
  for (const field of OUTBOUND_COORD_FIELDS) {
    const value = rounded[field]
    if (typeof value === 'number' && Number.isFinite(value)) {
      rounded[field] = snapToGrid(value)
    }
  }
  return rounded as unknown as T
}
