import { MoodEntryInclude, MoodEntryRepository } from '../repositories/mood-entry.repository'
import { MoodEntry } from '../schemas/mood-entry.schema'
import { resolveDayRange, type DayRangeInput } from './_resolve-day-range'
import { encodeMoodEntry } from './_encode-mood-entry'

export class GetTodayMoodEntryUseCase {
  private readonly moodEntryRepository = new MoodEntryRepository()

  execute = async (
    userId: string,
    range?: DayRangeInput,
  ): Promise<MoodEntry | null> => {
    const { start, end } = resolveDayRange(range)
    const row = await this.moodEntryRepository.getOne({
      where: {
        userId,
        capturedAt: { gte: start, lt: end },
      },
      include: MoodEntryInclude,
      orderBy: { capturedAt: 'desc' },
    })

    if (!row) return null

    return encodeMoodEntry(row)
  }
}
