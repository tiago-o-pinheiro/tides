import { Prisma } from '@prisma/client'
import { dictionaries, SUPPORTED_LOCALES, type TranslationKey } from '@tides/translations'
import {
  LEGACY_MOOD_WORD_INDEX,
  moodSlotFromDescriptor,
} from '../../mood-entry/use-cases/_mood-slot-from-descriptor'
import type { ExplorationOptions } from '../types/admin-exploration.types'
import { adminEmailExclusion } from './admin-sql'

const moodKeys: TranslationKey[] = [
  'today.mood.0',
  'today.mood.1',
  'today.mood.2',
  'today.mood.3',
  'today.mood.4',
]
const descriptors = new Set([
  ...LEGACY_MOOD_WORD_INDEX.keys(),
  ...SUPPORTED_LOCALES.flatMap((locale) => moodKeys.map((key) => dictionaries[locale][key])),
])
export const explorationMoodDictionary = [...descriptors].map((word) => ({
  word,
  slot: moodSlotFromDescriptor(word),
}))

export const explorationUserFilter = (language: ExplorationOptions['language']): Prisma.Sql => {
  const languageClause =
    language === 'all' ? Prisma.empty : Prisma.sql`AND u."language" = ${language}`
  return Prisma.sql`WHERE TRUE ${adminEmailExclusion()} ${languageClause}`
}

export const explorationPeriods = (options: ExplorationOptions): Prisma.Sql => Prisma.sql`
  periods AS (
    SELECT 'current'::text AS period, ${options.start}::timestamp AS start_at, ${options.end}::timestamp AS end_at
    UNION ALL SELECT 'previous'::text, ${options.previousStart}::timestamp, ${options.start}::timestamp
  )
`
