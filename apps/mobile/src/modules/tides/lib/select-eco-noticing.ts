import { type TranslationKey } from '@tides/translations'
import {
  type LightMoon,
  type LightReflectionEntry,
  selectLightReflection,
} from '../components/journey-light-reflection/lib/select-light-reflection'

export type { LightMoon, LightReflectionEntry }

export type EcoNoticing = {
  key: TranslationKey
  weekdayIndex?: number
}

export type SelectEcoNoticingInput = {
  entries: readonly LightReflectionEntry[]
  moon: LightMoon
  now: Date
  carryingMoreStandsBack?: boolean
}

export const RECAP_KEY_MAP: Readonly<Record<string, TranslationKey>> = {
  'journey.light.recap.heaviest-day': 'notice.noticing.recap.heaviest-day',
  'journey.light.recap.lightest-day': 'notice.noticing.recap.lightest-day',
  'journey.light.recap.heaviest-today': 'notice.noticing.recap.heaviest-today',
  'journey.light.recap.lightest-today': 'notice.noticing.recap.lightest-today',
  'journey.light.recap.steadiest-stretch': 'notice.noticing.recap.steadiest-stretch',
  'journey.light.recap.calmer-range': 'notice.noticing.recap.calmer-range',
  'journey.light.recap.varied-week': 'notice.noticing.recap.varied-range',
  'journey.light.recap.carrying-more': 'notice.noticing.recap.carrying-more',
}

export const selectEcoNoticing = (
  input: SelectEcoNoticingInput,
): EcoNoticing | null => {
  const { reflection } = selectLightReflection({ ...input, lastShown: null })
  if (reflection === null || reflection.category !== 'recap') return null

  const key = RECAP_KEY_MAP[reflection.key]
  if (key === undefined) return null

  return {
    key,
    ...(reflection.weekdayIndex !== undefined
      ? { weekdayIndex: reflection.weekdayIndex }
      : {}),
  }
}
