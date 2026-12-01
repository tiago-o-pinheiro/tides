import { readUserCache } from '../../core/services/auth/user-cache'

export const isSouthernLatitude = (latitude: number | null | undefined): boolean =>
  typeof latitude === 'number' && Number.isFinite(latitude) && latitude < 0

/**
 * Never derived from locale: `pt-br` maps to both hemispheres and `es` to a dozen
 * countries on both sides. `Models.MoodEntry` carries no coordinates, so the
 * user's own saved location — the same latitude the Eco and light-reflection
 * surfaces already read — is the entry's anchor as far as the device knows it.
 * Unknown or unreadable resolves to `undefined`, which leaves the field off the
 * payload and draws the northern limb every shipped client already draws.
 */
export const readSouthernHemisphere = async (): Promise<boolean | undefined> => {
  try {
    const latitude = (await readUserCache())?.locationLat ?? null
    return latitude === null ? undefined : isSouthernLatitude(latitude)
  } catch {
    return undefined
  }
}
