import { getTransitSnapshot } from './get-transit-snapshot'
import { getMeanNode } from './get-mean-node'
import { absLongitudeFromSky } from './detect-station'

export type EclipseLunationEvent = 'new' | 'full'

export const ECLIPSE_NODE_ORB_DEG = 12

/**
 * Wider than the naming orb because the tests answer different questions. A
 * false positive when *naming* an eclipse is a false statement; a false
 * positive when *suppressing* a card costs one cycle of silence. The greatest
 * partial solar ecliptic limit is ~18.5 deg and the greatest penumbral lunar
 * limit ~16.5 deg, both outside the naming orb, so a suppression test built on
 * 12 deg would let genuinely eclipsed lunations through.
 */
export const ECLIPSE_SUPPRESSION_NODE_ORB_DEG = 18

const angularDistance = (a: number, b: number): number => {
  const raw = Math.abs(((a - b) % 360) + 360) % 360
  return raw > 180 ? 360 - raw : raw
}

export const isEclipseLunation = (
  event: EclipseLunationEvent,
  instant: Date,
  nodeOrbDeg: number = ECLIPSE_NODE_ORB_DEG,
): boolean => {
  const snap = getTransitSnapshot(instant)
  if (!snap) return false
  const sun = snap.positions.sun
  const moon = snap.positions.moon
  if (!sun || !moon) return false
  const sunLon = absLongitudeFromSky(sun.sign, sun.degree)
  const moonLon = absLongitudeFromSky(moon.sign, moon.degree)
  if (sunLon === null || moonLon === null) return false
  const lunationLon = event === 'new' ? sunLon : moonLon
  const nodeLon = getMeanNode(instant)
  if (nodeLon === null) return false
  const toNorth = angularDistance(lunationLon, nodeLon)
  const toSouth = angularDistance(lunationLon, (nodeLon + 180) % 360)
  return Math.min(toNorth, toSouth) <= nodeOrbDeg
}
