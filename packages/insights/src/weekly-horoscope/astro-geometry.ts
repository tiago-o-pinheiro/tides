import type { ZodiacSign } from './types'

export const ZODIAC_ORDER: readonly ZodiacSign[] = [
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

export const normalizeDegrees = (lon: number): number => ((lon % 360) + 360) % 360

export const absLongitudeFromSign = (
  sign: string,
  degreeInSign: number,
): number | null => {
  const idx = ZODIAC_ORDER.findIndex((s) => s === sign)
  if (idx < 0) return null
  return idx * 30 + degreeInSign
}

export const signFromAbsLongitude = (lon: number): ZodiacSign =>
  ZODIAC_ORDER[Math.floor(normalizeDegrees(lon) / 30)]!

export const angularDistance = (a: number, b: number): number =>
  Math.abs(((a - b + 540) % 360) - 180)
