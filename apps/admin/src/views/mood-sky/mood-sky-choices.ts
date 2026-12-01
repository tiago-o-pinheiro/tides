import type { Models } from '@tides/models'
import { formatLanguageName } from '../../core/format'
import type { PeriodOption } from '../../ui/period-control'
import type { SelectOption } from '../../ui/select-field'

export type ExplorationDays = NonNullable<Models.AdminExplorationQuery['days']>
export type ExplorationLanguage = NonNullable<Models.AdminExplorationQuery['language']>
export type ExplorationBasis = NonNullable<Models.AdminExplorationQuery['basis']>
export type ExplorationChoice = Required<Models.AdminExplorationQuery>

export const MOOD_SKY_DAYS: readonly ExplorationDays[] = [7, 30, 90]
export const DEFAULT_MOOD_SKY_DAYS: ExplorationDays = 30
export const MOOD_SKY_DAYS_KEY = 'tides-admin.period.mood-sky'
export const DAY_OPTIONS: ReadonlyArray<PeriodOption<ExplorationDays>> = MOOD_SKY_DAYS.map((days) => ({
  value: days,
  label: `${days} days`,
}))

export const MOOD_SKY_LANGUAGES: readonly ExplorationLanguage[] = ['all', 'en', 'es', 'pt-br']
export const DEFAULT_MOOD_SKY_LANGUAGE: ExplorationLanguage = 'all'
export const MOOD_SKY_LANGUAGE_KEY = 'tides-admin.mood-sky.language'
export const LANGUAGE_OPTIONS: ReadonlyArray<SelectOption<ExplorationLanguage>> = MOOD_SKY_LANGUAGES.map(
  (language) => ({ value: language, label: language === 'all' ? 'All languages' : formatLanguageName(language) }),
)

export const MOOD_SKY_BASES: readonly ExplorationBasis[] = ['people', 'checkins']
export const DEFAULT_MOOD_SKY_BASIS: ExplorationBasis = 'people'
export const MOOD_SKY_BASIS_KEY = 'tides-admin.mood-sky.basis'
export const BASIS_OPTIONS: ReadonlyArray<PeriodOption<ExplorationBasis>> = [
  { value: 'people', label: 'People, latest check-in each' },
  { value: 'checkins', label: 'Every check-in' },
]
