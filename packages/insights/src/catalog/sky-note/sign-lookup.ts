import type { Lang, ZodiacSign } from '../../types'
import { SIGN_NAME } from '../../title-fragments'

const VALID_SIGNS = new Set(Object.keys(SIGN_NAME.en))

export const toZodiacSign = (raw: string): ZodiacSign | null => {
  const sign = raw.toLowerCase()
  if (!VALID_SIGNS.has(sign)) {
    console.error('[sky-note-tripwire] unknown-sign', { raw })
    return null
  }
  return sign as ZodiacSign
}

export const localizedSignName = (raw: string, lang: Lang): string => {
  const sign = toZodiacSign(raw)
  if (sign === null) return raw
  return SIGN_NAME[lang][sign] ?? SIGN_NAME.en[sign]
}
