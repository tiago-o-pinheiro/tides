import { Value } from '@sinclair/typebox/value'
import { diaryCards } from '../../diary/use-cases/diary-cards'
import type { MoodEntryRow } from '../../insights/use-cases/_mindset-prompt'
import { isPrismaKnownError } from '../../../core/errors/prisma-error'
import { MoodEntryInclude, MoodEntryRepository } from '../repositories/mood-entry.repository'
import { GetMoodEntriesQuery, MoodEntry } from '../schemas/mood-entry.schema'
import { encodeMoodEntry } from './_encode-mood-entry'

const DEFAULT_LIMIT = 50

export class GetMoodEntriesUseCase {
  private readonly moodEntryRepository = new MoodEntryRepository()

  execute = async (userId: string, query: GetMoodEntriesQuery): Promise<MoodEntry[]> => {
    const {
      limit = DEFAULT_LIMIT,
      cursor,
      withDiaryCards,
      locale,
    } = Value.Decode(GetMoodEntriesQuery, query)

    try {
      const rows = await this.moodEntryRepository.getMany({
        where: { userId },
        orderBy: { capturedAt: 'desc' },
        take: limit,
        include: MoodEntryInclude,
        ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      })

      if (!withDiaryCards) return rows.map(encodeMoodEntry)
      const cards = await diaryCards(userId, rows as unknown as MoodEntryRow[], locale)
      return rows.map((row) =>
        Value.Encode(MoodEntry, { ...encodeMoodEntry(row), diaryCard: cards.get(row.id)! }),
      )
    } catch (error) {
      if (cursor && isPrismaKnownError(error, 'P2025')) return []
      throw error
    }
  }
}
