import { SYNODIC_MONTH_DAYS } from '@tides/astro'
import { type Models } from '@tides/models'
import { translate, type SupportedLocale, type TranslationKey } from '@tides/translations'

export type RenderedObservation = { sentence: string; evidence: string }

const DAY_MS = 86_400_000
const LOCAL_DAY = /^(\d{4})-(\d{2})-(\d{2})$/

const dayKeyToEpochDay = (dayKey: string): number | null => {
  const match = LOCAL_DAY.exec(dayKey)
  if (match === null) return null
  const monthNumber = Number(match[2])
  if (monthNumber < 1 || monthNumber > 12) return null
  const epoch = Date.UTC(Number(match[1]), monthNumber - 1, Number(match[3]))
  return Number.isNaN(epoch) ? null : Math.floor(epoch / DAY_MS)
}

const wholeMoonsBetween = (sinceEpochDay: number, todayEpochDay: number): number =>
  Math.max(0, Math.floor((todayEpochDay - sinceEpochDay) / SYNODIC_MONTH_DAYS))

const translator =
  (locale: SupportedLocale) =>
  (id: string, replace?: Record<string, string>): string =>
    translate({ id: id as TranslationKey, ...(replace ? { replace } : {}) }, locale)

type Translator = ReturnType<typeof translator>

const renderEvidence = (
  evidence: Models.AwarenessImpression['evidence'],
  today: string,
  t: Translator,
): string => {
  const sinceEpochDay = dayKeyToEpochDay(evidence.since)
  const todayEpochDay = dayKeyToEpochDay(today)
  if (sinceEpochDay === null || todayEpochDay === null) return ''
  if (evidence.count === 1) return t('awareness.evidence.single')

  const count = String(evidence.count)
  const moons = wholeMoonsBetween(sinceEpochDay, todayEpochDay)
  if (moons === 0) return t('awareness.evidence.moons.none', { count })
  if (moons === 1) return t('awareness.evidence.moons.one', { count })
  return t('awareness.evidence.moons', { count, moons: String(moons) })
}

const renderSentence = (sentence: Models.AwarenessSentence, t: Translator): string => {
  switch (sentence.template) {
    case 'shift.heavier':
    case 'shift.lighter':
      return t(`awareness.${sentence.template}`)
    case 'theme-shift.more':
    case 'theme-shift.less':
    case 'theme-mood.heavier':
    case 'theme-mood.lighter':
      return t(`awareness.${sentence.template}`, { theme: t(`awareness.theme.${sentence.theme}`) })
    case 'word-shift.more':
    case 'word-shift.less':
      return t(`awareness.${sentence.template}`, { word: t(`today.mood.${sentence.wordSlot}`) })
  }
}

export const renderObservation = (
  impression: Models.AwarenessImpression,
  locale: SupportedLocale,
  today: string,
): RenderedObservation => {
  const t = translator(locale)
  return { sentence: renderSentence(impression.sentence, t), evidence: renderEvidence(impression.evidence, today, t) }
}
