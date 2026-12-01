import type { Prisma } from '@prisma/client'
import { MoodEntryInclude, MoodEntryRepository } from '../repositories/mood-entry.repository'
import { type AnniversaryWindowsQuery, type MoodEntry } from '../schemas/mood-entry.schema'
import { encodeMoodEntry } from './_encode-mood-entry'
import { resolveAnniversaryWindows, type AnniversaryWindow } from './_resolve-anniversary-windows'

const selectDay = (window: AnniversaryWindow): Prisma.MoodEntryWhereInput => {
  const instants =
    window.start && window.end ? { capturedAt: { gte: window.start, lt: window.end } } : null
  if (!window.dayKey) return instants ?? {}
  if (!instants) return { localDayKey: window.dayKey }
  return { OR: [{ localDayKey: window.dayKey }, { localDayKey: null, ...instants }] }
}

export class GetAnniversaryCandidatesUseCase {
  private readonly moodEntryRepository = new MoodEntryRepository()

  execute = async (
    userId: string,
    query: AnniversaryWindowsQuery | undefined,
  ): Promise<MoodEntry[]> => {
    const windows = resolveAnniversaryWindows(query)
    if (windows.length === 0) return []

    const rows = await Promise.all(
      windows.map(async (window) => ({
        row: await this.moodEntryRepository.getOne({
          where: { userId, safetyFlag: false, ...selectDay(window) },
          include: MoodEntryInclude,
          orderBy: { capturedAt: 'desc' },
        }),
        civilDay: window.dayKey !== undefined,
      })),
    )

    const seen = new Set<string>()
    const candidates: MoodEntry[] = []
    for (const { row, civilDay } of rows) {
      if (!row || seen.has(row.id)) continue
      seen.add(row.id)
      const encoded = encodeMoodEntry(row)
      candidates.push(
        civilDay && row.localDayKey
          ? { ...encoded, diaryCard: { localDayKey: row.localDayKey, title: null, labels: [] } }
          : encoded,
      )
    }
    return candidates
  }
}
