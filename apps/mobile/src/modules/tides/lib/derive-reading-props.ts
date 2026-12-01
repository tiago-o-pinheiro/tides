import type { Models } from '@tides/models'
import type { SupportedLocale } from '@tides/translations'
import type { TranslateFn } from '../../language'
import type { WeeklyReadingProps } from '../echoes/top-slot/weekly-reading'
import type { WeeklyHoroscopeStatus } from '../hooks/use-weekly-horoscope'
import { deriveHoroscopeConstellation } from './derive-horoscope-constellation'
import { deriveHoroscopeSigil, formatWeekRange } from './derive-horoscope-sigil'

type DeriveReadingPropsArgs = {
  isPremium: boolean
  status: WeeklyHoroscopeStatus
  horoscope: Models.InsightItem | null
  language: SupportedLocale
  t: TranslateFn
  timeZone: string
  reduceMotion: boolean
}

export const deriveReadingProps = ({
  isPremium,
  status,
  horoscope,
  language,
  t,
  timeZone,
  reduceMotion,
}: DeriveReadingPropsArgs): WeeklyReadingProps | null => {
  if (!isPremium || status !== 'ready') return null
  if (horoscope === null) return null

  const ctx =
    horoscope.contextJson && typeof horoscope.contextJson === 'object'
      ? (horoscope.contextJson as Record<string, unknown>)
      : {}
  const range = formatWeekRange(ctx.weekStart, ctx.weekEnd, language, timeZone) ?? ''
  const eyebrow = t('notice.horoscope.eyebrow', { range })
  const sigil = deriveHoroscopeSigil(horoscope, language, t, timeZone)
  const rawDateLine = sigil?.dateLine ?? null
  const dateLine =
    rawDateLine !== null && rawDateLine !== range
      ? t('notice.frame.closest', { date: rawDateLine })
      : null
  return {
    eyebrow,
    title: horoscope.title,
    body: horoscope.body,
    weekRange: range,
    weekStartIso: typeof ctx.weekStart === 'string' ? ctx.weekStart : null,
    weekEndIso: typeof ctx.weekEnd === 'string' ? ctx.weekEnd : null,
    constellationSign: deriveHoroscopeConstellation(horoscope),
    dateLine,
    a11yLabel: `${eyebrow}. ${horoscope.title}. ${horoscope.body}`,
    a11yHintOpen: t('notice.horoscope.a11y.expand'),
    reduceMotion,
  }
}
