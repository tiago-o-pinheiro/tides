import type { ZodiacSign } from '../../types'

const PASCAL_TO_LOWER: Record<string, ZodiacSign> = {
  Aries: 'aries',
  Taurus: 'taurus',
  Gemini: 'gemini',
  Cancer: 'cancer',
  Leo: 'leo',
  Virgo: 'virgo',
  Libra: 'libra',
  Scorpio: 'scorpio',
  Sagittarius: 'sagittarius',
  Capricorn: 'capricorn',
  Aquarius: 'aquarius',
  Pisces: 'pisces',
}

export const toCatalogSign = (astroSign: string): ZodiacSign | null => {
  const out = PASCAL_TO_LOWER[astroSign]
  return out ?? null
}
