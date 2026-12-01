import {
  LIVE_COORDS_COMPOSE_TIMEOUT_MS,
  readLiveCoords,
  weatherAnchorFrom,
  type LiveCoordsRead,
  type WeatherAnchor,
} from './live-coords'
import {
  resolvePlaceFrom,
  type ResolvedPlace,
  type SavedPlace,
} from './resolve-today-place'

export const ANCHOR_SETTLE_GRACE_MS = 1500

export type AnchorSessionState = {
  settled: boolean
  labelSettled: boolean
  read: LiveCoordsRead | null
  place: ResolvedPlace | null
}

type Session = {
  saved: SavedPlace
  read: LiveCoordsRead | null
  readAt: number | null
  labelSettled: boolean
  place: ResolvedPlace | null
  coords: Promise<LiveCoordsRead>
  label: Promise<ResolvedPlace | null>
}

const IDLE: AnchorSessionState = { settled: false, labelSettled: false, read: null, place: null }

let session: Session | null = null

let snapshot: AnchorSessionState = IDLE

const listeners = new Set<() => void>()

const notify = (): void => {
  snapshot = session
    ? {
        settled: session.read !== null,
        labelSettled: session.labelSettled,
        read: session.read,
        place: session.place,
      }
    : IDLE
  for (const listener of listeners) listener()
}

const isPermissionMissing = (read: LiveCoordsRead | null): boolean =>
  read?.status === 'unavailable' && read.reason === 'permission-not-granted'

/**
 * The composer names only the place read on this open. The saved place survives solely
 * to be asked about when permission is missing; `label` keeps it for Today's place line.
 */
const composePlaceOf = (
  read: LiveCoordsRead | null,
  resolved: ResolvedPlace | null,
): ResolvedPlace | null => {
  if (resolved?.source === 'live') return resolved
  return isPermissionMissing(read) ? resolved : null
}

const startRead = (current: Session): void => {
  current.coords = readLiveCoords({ timeoutMs: LIVE_COORDS_COMPOSE_TIMEOUT_MS }).then(
    (read) => {
      current.read = read
      current.readAt = Date.now()
      if (session === current) notify()
      return read
    },
  )
  current.label = current.coords
    .then((read) => resolvePlaceFrom(read, current.saved))
    .catch(() => null)
    .then((resolved) => {
      current.place = composePlaceOf(current.read, resolved)
      current.labelSettled = true
      if (session === current) notify()
      return resolved
    })
}

export const beginAnchorSession = (saved: SavedPlace): void => {
  if (session) return
  const current: Session = {
    saved,
    read: null,
    readAt: null,
    labelSettled: false,
    place: null,
    coords: Promise.resolve({ status: 'unavailable', reason: 'no-fix' }),
    label: Promise.resolve(null),
  }
  session = current
  startRead(current)
  notify()
}

export const refreshAnchorSession = (): void => {
  if (!session) return
  session.read = null
  session.readAt = null
  session.labelSettled = false
  session.place = null
  startRead(session)
  notify()
}

export const clearAnchorSession = (): void => {
  session = null
  notify()
}

export const readAnchorSession = (): AnchorSessionState => snapshot

export const subscribeAnchorSession = (listener: () => void): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const anchorSessionLabel = (): Promise<ResolvedPlace | null> =>
  session ? session.label : Promise.resolve(null)

const withBudget = async <T>(work: Promise<T>, budgetMs: number): Promise<void> => {
  let timeoutHandle: ReturnType<typeof setTimeout> | undefined
  try {
    await Promise.race([
      work,
      new Promise<void>((resolve) => {
        timeoutHandle = setTimeout(resolve, budgetMs)
      }),
    ])
  } finally {
    clearTimeout(timeoutHandle)
  }
}

const anchorOf = (current: Session): WeatherAnchor | null => {
  const { read, readAt } = current
  if (!read || read.status !== 'live' || readAt === null) return null
  const atRead = weatherAnchorFrom(read)
  return {
    ...atRead,
    weatherFixAgeMs: atRead.weatherFixAgeMs + Math.max(0, Date.now() - readAt),
  }
}

export const settleAnchorSession = async (
  budgetMs: number = ANCHOR_SETTLE_GRACE_MS,
): Promise<WeatherAnchor | null> => {
  const current = session
  if (!current) return null
  await withBudget(current.coords, budgetMs)
  return anchorOf(current)
}

export const settleAnchorPlace = async (budgetMs: number): Promise<ResolvedPlace | null> => {
  const current = session
  if (!current) return null
  await withBudget(current.label, Math.max(0, budgetMs))
  return current.place?.source === 'live' ? current.place : null
}

export const anchorSessionFix = (): Promise<WeatherAnchor | null> => {
  const current = session
  if (!current) return Promise.resolve(null)
  return current.coords.then(() => anchorOf(current))
}
