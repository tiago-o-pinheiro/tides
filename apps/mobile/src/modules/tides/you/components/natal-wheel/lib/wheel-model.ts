import { type NatalChart, type PlanetKey } from '@tides/astro'
import { SIGN_ORDER } from '../../../../tides.layout'

const WHEEL_BODY_ORDER: readonly PlanetKey[] = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
]

export type WheelBody = { key: PlanetKey; longitude: number }

export type NatalWheelModel = {
  /** Null when the birth time is unknown: nothing orients the wheel but Aries. */
  ascendant: number | null
  midheaven: number | null
  /** Exactly twelve absolute longitudes, or absent — never a partial set. */
  houseCusps?: readonly number[] | null
  bodies: readonly WheelBody[]
}

const HOUSE_COUNT = 12

const readHouseCusps = (chart: NatalChart): readonly number[] | null => {
  if (!chart.housesReliable) return null
  const cusps = chart.houseCusps
  if (!Array.isArray(cusps) || cusps.length !== HOUSE_COUNT) return null
  const allFinite = cusps.every(
    (longitude) => typeof longitude === 'number' && Number.isFinite(longitude),
  )
  return allFinite ? cusps : null
}

export const absoluteLongitude = (
  sign: string,
  degreeInSign: number,
): number | null => {
  const index = SIGN_ORDER.findIndex((name) => name === sign)
  if (index < 0) return null
  return index * 30 + degreeInSign
}

export const readNatalWheel = (chart: NatalChart): NatalWheelModel => {
  const angles = chart.housesReliable ? chart.angles : null

  const bodies = WHEEL_BODY_ORDER.reduce<WheelBody[]>((kept, key) => {
    const position = chart.positions[key]
    const longitude = position
      ? absoluteLongitude(position.sign, position.degreeInSign)
      : null
    if (longitude !== null) kept.push({ key, longitude })
    return kept
  }, [])

  return {
    ascendant: angles
      ? absoluteLongitude(angles.asc.sign, angles.asc.degreeInSign)
      : null,
    midheaven: angles
      ? absoluteLongitude(angles.mc.sign, angles.mc.degreeInSign)
      : null,
    houseCusps: readHouseCusps(chart),
    bodies,
  }
}

export const wheelOrientation = (model: NatalWheelModel): number =>
  model.ascendant ?? 0
