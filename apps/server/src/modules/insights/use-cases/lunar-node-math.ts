import { CARDINAL_PHASE_HALF_WIDTH_DEG, type LunationEventType, type TransitSnapshot } from '@tides/astro'
import type { LunationEvent } from '@tides/insights'
import { absLongitudeFromSky } from './insight-sky-math'

const ECLIPSE_NODE_ORB = 12

const TARGET_DELTA_DEG: Record<LunationEventType, number> = {
  'new-moon': 0,
  'full-moon': 180,
}

const isEclipseNearNode = (
  lunationLon: number,
  meanNodeLon: number | null,
): boolean => {
  if (meanNodeLon === null) return false
  const distance = (a: number, b: number): number => {
    const diff = Math.abs(((a - b + 540) % 360) - 180)
    return diff
  }
  const toNorth = distance(lunationLon, meanNodeLon)
  const toSouth = distance(lunationLon, (meanNodeLon + 180) % 360)
  return Math.min(toNorth, toSouth) <= ECLIPSE_NODE_ORB
}

const geometryAt = (
  peakISO: string,
  fallbackSky: TransitSnapshot,
  skyAt: (date: Date) => TransitSnapshot | null,
): { sunLon: number; moonLon: number } | null => {
  const peakSky = skyAt(new Date(peakISO)) ?? fallbackSky
  const sun = peakSky.positions.sun
  const moon = peakSky.positions.moon
  if (!sun || !moon) return null
  const sunLon = absLongitudeFromSky(sun.sign, sun.degree)
  const moonLon = absLongitudeFromSky(moon.sign, moon.degree)
  if (sunLon === null || moonLon === null) return null
  return { sunLon, moonLon }
}

const deltaFromTarget = (delta: number, target: number): number =>
  Math.abs(((delta - target + 540) % 360) - 180)

/**
 * The instant comes from a time search anchored on `now`, not on `now`'s own
 * geometric delta — a card that is 2 (or, for an eclipse, 7) days past its
 * peak reads a `now`-sky nowhere near the cardinal band, but the peak itself
 * still is. The ±12° check below validates that the resolved instant is a
 * genuine syzygy of the requested kind rather than gating on `now`.
 */
const candidateFor = (
  eventKind: LunationEventType,
  now: Date,
  fallbackSky: TransitSnapshot,
  meanNodeLon: number | null,
  findNearestSyzygy: (date: Date, event: LunationEventType) => string | null,
  skyAt: (date: Date) => TransitSnapshot | null,
): LunationEvent | null => {
  const peakISO = findNearestSyzygy(now, eventKind)
  if (peakISO === null) return null
  const peakGeometry = geometryAt(peakISO, fallbackSky, skyAt)
  if (peakGeometry === null) return null
  const rawDelta = ((peakGeometry.moonLon - peakGeometry.sunLon + 540) % 360) - 180
  if (deltaFromTarget(rawDelta, TARGET_DELTA_DEG[eventKind]) > CARDINAL_PHASE_HALF_WIDTH_DEG) {
    return null
  }
  const lunationLon =
    eventKind === 'new-moon'
      ? ((peakGeometry.sunLon % 360) + 360) % 360
      : ((peakGeometry.moonLon % 360) + 360) % 360
  return {
    event: eventKind,
    dateUTC: peakISO,
    absLongitude: lunationLon,
    isEclipse: isEclipseNearNode(lunationLon, meanNodeLon),
  }
}

export const detectLunation = (
  sky: TransitSnapshot,
  now: Date,
  meanNodeLon: number | null,
  findNearestSyzygy: (date: Date, event: LunationEventType) => string | null,
  skyAt: (date: Date) => TransitSnapshot | null,
): LunationEvent | null => {
  const newMoon = candidateFor('new-moon', now, sky, meanNodeLon, findNearestSyzygy, skyAt)
  const fullMoon = candidateFor('full-moon', now, sky, meanNodeLon, findNearestSyzygy, skyAt)
  if (newMoon === null) return fullMoon
  if (fullMoon === null) return newMoon
  const newDeltaMs = Math.abs(now.getTime() - Date.parse(newMoon.dateUTC))
  const fullDeltaMs = Math.abs(now.getTime() - Date.parse(fullMoon.dateUTC))
  return newDeltaMs <= fullDeltaMs ? newMoon : fullMoon
}
