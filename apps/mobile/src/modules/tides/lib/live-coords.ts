import * as Location from 'expo-location'
import { snapToGrid } from '@tides/models'

export const LIVE_COORDS_TIMEOUT_MS = 3000
export const LIVE_COORDS_COMPOSE_TIMEOUT_MS = 12000
export const CACHED_FIX_MAX_AGE_MS = 3 * 60 * 1000
export const CACHED_FIX_REQUIRED_ACCURACY_M = 1000

/**
 * Android reports every approximate fix at 2000 m or worse and refreshes an approximate
 * last-known fix only about every ten minutes, so the precise bounds would reject it always.
 */
export const APPROXIMATE_CACHED_FIX_MAX_AGE_MS = 10 * 60 * 1000
export const APPROXIMATE_CACHED_FIX_REQUIRED_ACCURACY_M = 3000

export type LiveCoordsUnavailableReason =
  | 'permission-not-granted'
  | 'no-fix'
  | 'error'

export type LiveCoordsRead =
  | { status: 'live'; latitude: number; longitude: number; ageMs: number }
  | { status: 'unavailable'; reason: LiveCoordsUnavailableReason }

export type LiveFix = Extract<LiveCoordsRead, { status: 'live' }>

export type WeatherAnchor = {
  weatherLat: number
  weatherLng: number
  weatherFixAgeMs: number
}

export const weatherAnchorFrom = (fix: LiveFix): WeatherAnchor => ({
  weatherLat: snapToGrid(fix.latitude),
  weatherLng: snapToGrid(fix.longitude),
  weatherFixAgeMs: fix.ageMs,
})

type FreshRead =
  | { status: 'fix'; position: Location.LocationObject }
  | { status: 'timeout' }
  | { status: 'error' }

type CachedFixBounds = { maxAge: number; requiredAccuracy: number }

const PRECISE_CACHED_FIX: CachedFixBounds = {
  maxAge: CACHED_FIX_MAX_AGE_MS,
  requiredAccuracy: CACHED_FIX_REQUIRED_ACCURACY_M,
}

const APPROXIMATE_CACHED_FIX: CachedFixBounds = {
  maxAge: APPROXIMATE_CACHED_FIX_MAX_AGE_MS,
  requiredAccuracy: APPROXIMATE_CACHED_FIX_REQUIRED_ACCURACY_M,
}

const cachedFixBoundsFor = (permission: Location.LocationPermissionResponse): CachedFixBounds =>
  permission.android?.accuracy === 'coarse' ? APPROXIMATE_CACHED_FIX : PRECISE_CACHED_FIX

const unavailable = (reason: LiveCoordsUnavailableReason): LiveCoordsRead => ({
  status: 'unavailable',
  reason,
})

const live = (position: Location.LocationObject): LiveCoordsRead => ({
  status: 'live',
  latitude: position.coords.latitude,
  longitude: position.coords.longitude,
  ageMs: Math.max(0, Date.now() - position.timestamp),
})

const withTimeout = async <T>(work: Promise<T>, timeoutMs: number): Promise<T | null> => {
  let timeoutHandle: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race<T | null>([
      work,
      new Promise<null>((resolve) => {
        timeoutHandle = setTimeout(() => resolve(null), timeoutMs)
      }),
    ])
  } finally {
    clearTimeout(timeoutHandle)
  }
}

const readFreshPosition = async (timeoutMs: number): Promise<FreshRead> => {
  try {
    const position = await withTimeout(
      Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        mayShowUserSettingsDialog: false,
      }),
      timeoutMs,
    )
    return position ? { status: 'fix', position } : { status: 'timeout' }
  } catch {
    return { status: 'error' }
  }
}

const readCachedFix = async (
  bounds: CachedFixBounds,
  timeoutMs: number,
): Promise<Location.LocationObject | null> => {
  try {
    return await withTimeout(Location.getLastKnownPositionAsync(bounds), timeoutMs)
  } catch {
    return null
  }
}

const newerOf = (
  first: Location.LocationObject | null,
  second: Location.LocationObject | null,
): Location.LocationObject | null => {
  if (!first) return second
  if (!second) return first
  return second.timestamp > first.timestamp ? second : first
}

export type ReadLiveCoordsOptions = { timeoutMs?: number }

export const readLiveCoords = async ({
  timeoutMs = LIVE_COORDS_TIMEOUT_MS,
}: ReadLiveCoordsOptions = {}): Promise<LiveCoordsRead> => {
  try {
    const permission = await Location.getForegroundPermissionsAsync()
    if (permission.status !== 'granted') return unavailable('permission-not-granted')

    const cachedRead = readCachedFix(cachedFixBoundsFor(permission), timeoutMs)
    const fresh = await readFreshPosition(timeoutMs)
    const cached = await cachedRead

    const newest = newerOf(fresh.status === 'fix' ? fresh.position : null, cached)
    if (newest) return live(newest)

    return unavailable(fresh.status === 'error' ? 'error' : 'no-fix')
  } catch {
    return unavailable('error')
  }
}
