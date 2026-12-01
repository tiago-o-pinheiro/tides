import type { InsightItem as PrismaInsightItem } from '@prisma/client'
import type { MindsetTimeOfDay } from '@tides/insights'
import { buildCannedFallback } from '../../../services/ai/canned-fallback'
import { hasMood } from '../../mood-entry/use-cases/_has-mood'
import { buildMindsetFallback } from '../../../services/ai/mindset-fallback'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import { InsightItem } from '../schemas/insight.schema'
import { encodeInsight } from './_encode-insight'
import { normalizeLocale, type SupportedLocale } from './insight-locale'
import {
  moonForCanned,
  timeOfDayForMindset,
  weatherForCanned,
  type MoodEntryRow,
} from './_mindset-prompt'

const MINDSET_TIMES_OF_DAY: readonly MindsetTimeOfDay[] = [
  'morning',
  'afternoon',
  'evening',
  'night',
]

const mindsetTimeOfDayOf = (contextJson: unknown): MindsetTimeOfDay | null => {
  if (contextJson === null || typeof contextJson !== 'object') return null
  const ctx = contextJson as { kind?: unknown; timeOfDay?: unknown }
  if (ctx.kind !== 'mindset') return null
  return typeof ctx.timeOfDay === 'string' &&
    (MINDSET_TIMES_OF_DAY as readonly string[]).includes(ctx.timeOfDay)
    ? (ctx.timeOfDay as MindsetTimeOfDay)
    : null
}

const isMindsetRow = (contextJson: unknown): boolean =>
  contextJson !== null &&
  typeof contextJson === 'object' &&
  (contextJson as { kind?: unknown }).kind === 'mindset'

export class GetInsightByMoodEntryUseCase {
  private readonly insightRepository = new InsightItemRepository()
  private readonly moodEntryRepository = new MoodEntryRepository()

  execute = async (
    userId: string,
    moodEntryId: string,
    locale?: string,
  ): Promise<InsightItem | null> => {
    const requestedLocale = locale === undefined ? undefined : normalizeLocale(locale)
    if (requestedLocale !== undefined) {
      const localised = await this.insightRepository.getOne({
        where: { userId, moodEntryId, cadence: 'daily', locale: requestedLocale },
        orderBy: { createdAt: 'desc' },
      })
      if (localised) return encodeInsight(localised)
    }

    const row = await this.insightRepository.getOne({
      where: { userId, moodEntryId, cadence: 'daily' },
      orderBy: { createdAt: 'desc' },
    })
    if (!row) return null
    if (requestedLocale === undefined) return encodeInsight(row)

    return this.substituteLocale(row, moodEntryId, requestedLocale)
  }

  private substituteLocale = async (
    row: PrismaInsightItem,
    moodEntryId: string,
    locale: SupportedLocale,
  ): Promise<InsightItem | null> => {
    const entry = (await this.moodEntryRepository.getUnique({
      where: { id: moodEntryId },
      include: { weatherSnapshot: true },
    })) as MoodEntryRow | null
    if (!entry) return null

    return substituteInsightLocale(row, entry, locale)
  }
}

export const substituteInsightLocale = (
  row: PrismaInsightItem,
  entry: MoodEntryRow,
  locale: SupportedLocale,
): InsightItem => {
  const substitute = isMindsetRow(row.contextJson)
    ? buildMindsetFallback({
        locale,
        timeOfDay: mindsetTimeOfDayOf(row.contextJson) ?? timeOfDayForMindset(entry.capturedAt),
      })
    : buildCannedFallback({
        cadence: 'daily',
        locale,
        seed: entry.id,
        intensity: entry.intensity,
        hasMood: hasMood(entry),
        moonPhase: moonForCanned(entry.moonPhase),
        weather: weatherForCanned(entry.weatherSnapshot),
      })

  return encodeInsight(
    {
      ...row,
      locale,
      source: 'canned',
      title: substitute.title,
      body: substitute.body,
    },
    { localeSubstituted: true },
  )
}
