import type { PlanetKey, TransitAbsLongitudes, TransitSnapshot } from '@tides/astro'

const ZODIAC_ORDER = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
] as const

const PLANET_KEYS: readonly PlanetKey[] = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
] as const

const PERSONAL_PLANETS_FOR_SIG: readonly PlanetKey[] = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
] as const

export const signSignatureOf = (snapshot: TransitSnapshot): string =>
  PERSONAL_PLANETS_FOR_SIG.map(
    (p) => `${p}:${snapshot.positions[p]?.sign ?? '?'}`,
  ).join('|')

export const absLongitudeFromSky = (
  sign: string,
  degreeInSign: number,
): number | null => {
  const idx = ZODIAC_ORDER.findIndex((s) => s === sign)
  if (idx < 0) return null
  return idx * 30 + degreeInSign
}

export const skyToAbsLongitudes = (sky: TransitSnapshot): TransitAbsLongitudes => {
  const out: Partial<Record<PlanetKey, number>> = {}
  for (const key of PLANET_KEYS) {
    const pos = sky.positions[key]
    if (!pos) continue
    const lon = absLongitudeFromSky(pos.sign, pos.degree)
    if (typeof lon === 'number') out[key] = lon
  }
  return out
}
