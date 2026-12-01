import { snapToGrid } from '@tides/models'

const PROFILE_COORD_FIELDS = [
  'locationLat',
  'locationLng',
  'birthPlaceLat',
  'birthPlaceLng',
] as const

type ProfileCoordField = (typeof PROFILE_COORD_FIELDS)[number]

export const snapProfileCoords = <T extends Partial<Record<ProfileCoordField, number | null>>>(
  input: T,
): T => {
  const snapped = { ...input }
  for (const field of PROFILE_COORD_FIELDS) {
    const value = snapped[field]
    if (typeof value === 'number' && Number.isFinite(value)) {
      Object.assign(snapped, { [field]: snapToGrid(value) })
    }
  }
  return snapped
}
