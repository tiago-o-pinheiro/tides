import { Models } from '@tides/models'
import { normalizeLocale } from '@tides/translations'
import { DiaryRepository } from '../repositories/diary.repository'
import { substituteInsightLocale } from '../../insights/use-cases/get-insight-by-mood-entry.use-case'
import type { MoodEntryRow } from '../../insights/use-cases/_mindset-prompt'

export const diaryCards = async (
  userId: string,
  entries: readonly MoodEntryRow[],
  locale?: string,
): Promise<Map<string, Models.DiaryCard>> => {
  const repository = new DiaryRepository()
  const requested = locale === undefined ? undefined : normalizeLocale(locale)
  const ids = entries.map((entry) => entry.id)
  const [insights, mentions] = await Promise.all([
    repository.insights(userId, ids, requested),
    repository.mentions(userId, ids),
  ])
  const byEntry = new Map(insights.map((row) => [row.moodEntryId, row]))
  return new Map(
    entries.map((entry) => {
      const row = byEntry.get(entry.id)
      const title =
        !row || entry.safetyFlag
          ? null
          : requested === undefined || row.locale === requested
            ? row.title
            : substituteInsightLocale(row, entry, requested).title
      return [
        entry.id,
        {
          localDayKey: entry.localDayKey ?? null,
          title,
          labels: entry.safetyFlag
            ? []
            : mentions
                .filter((mention) => mention.moodEntryId === entry.id)
                .slice(0, 3)
                .map(({ labelId, kind, key, display }) => ({ labelId, kind, key, display })),
        },
      ]
    }),
  )
}
