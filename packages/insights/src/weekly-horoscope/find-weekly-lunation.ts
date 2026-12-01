import {
  findLunationInstant,
  getMeanNode,
  getTransitSnapshot,
  type LunationEventType,
} from '@tides/astro'
import { absLongitudeFromSign, angularDistance, normalizeDegrees } from './astro-geometry'

export type WeeklyLunation = {
  event: LunationEventType
  dateUTC: string
  absLongitude: number
  isEclipse: boolean
}

const MS_PER_DAY = 24 * 60 * 60 * 1000

const ECLIPSE_NODE_ORB = 12

const SUN_MOON_OFFSETS: Record<LunationEventType, number> = {
  'new-moon': 0,
  'full-moon': 180,
}

const isEclipseNearNode = (
  lunationLon: number,
  meanNodeLon: number | null,
): boolean => {
  if (meanNodeLon === null) return false
  const toNorth = angularDistance(lunationLon, meanNodeLon)
  const toSouth = angularDistance(lunationLon, (meanNodeLon + 180) % 360)
  return Math.min(toNorth, toSouth) <= ECLIPSE_NODE_ORB
}

const sunMoonLongitudes = (
  date: Date,
): { sun: number; moon: number } | null => {
  const snap = getTransitSnapshot(date)
  if (!snap) return null
  const sun = snap.positions.sun
  const moon = snap.positions.moon
  if (!sun || !moon) return null
  const sunLon = absLongitudeFromSign(sun.sign, sun.degree)
  const moonLon = absLongitudeFromSign(moon.sign, moon.degree)
  if (sunLon === null || moonLon === null) return null
  return { sun: sunLon, moon: moonLon }
}

const reducedDelta = (date: Date, offsetDeg: number): number | null => {
  const lons = sunMoonLongitudes(date)
  if (lons === null) return null
  return ((lons.moon - lons.sun - offsetDeg + 540) % 360) - 180
}

const resolveEvent = (
  event: LunationEventType,
  startMs: number,
  endMs: number,
): WeeklyLunation | null => {
  const offset = SUN_MOON_OFFSETS[event]

  let previousMs = startMs
  let previousValue = reducedDelta(new Date(previousMs), offset)

  const probeCount = Math.ceil((endMs - startMs) / MS_PER_DAY)
  for (let i = 1; i <= probeCount; i++) {
    const currentMs = Math.min(startMs + i * MS_PER_DAY, endMs)
    const currentValue = reducedDelta(new Date(currentMs), offset)

    if (previousValue !== null && currentValue !== null) {
      const crossesZero = previousValue * currentValue < 0
      const isRealCrossing =
        crossesZero && Math.abs(previousValue - currentValue) < 180
      if (isRealCrossing) {
        const anchorMs = previousMs + Math.floor((currentMs - previousMs) / 2)
        const instantISO = findLunationInstant(new Date(anchorMs), event)
        if (instantISO !== null) {
          const instantMs = new Date(instantISO).getTime()
          if (instantMs >= startMs && instantMs <= endMs) {
            const lons = sunMoonLongitudes(new Date(instantMs))
            if (lons !== null) {
              const absLongitude =
                event === 'new-moon'
                  ? normalizeDegrees(lons.sun)
                  : normalizeDegrees(lons.moon)
              const meanNodeLon = getMeanNode(new Date(instantMs))
              return {
                event,
                dateUTC: instantISO,
                absLongitude,
                isEclipse: isEclipseNearNode(absLongitude, meanNodeLon),
              }
            }
          }
        }
      }
    }

    previousMs = currentMs
    previousValue = currentValue
  }

  return null
}

export const findWeeklyLunation = (
  weekStart: Date,
  weekEnd: Date,
): WeeklyLunation | null => {
  const startMs = weekStart.getTime()
  const endMs = weekEnd.getTime()
  if (!(endMs > startMs)) return null

  const newMoon = resolveEvent('new-moon', startMs, endMs)
  if (newMoon !== null) return newMoon
  return resolveEvent('full-moon', startMs, endMs)
}
