import type {
  MoodEntry as PrismaMoodEntry,
  WeatherSnapshot as PrismaWeatherSnapshot,
} from '@prisma/client'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { MoodEntryInclude, MoodEntryRepository } from '../repositories/mood-entry.repository'
import { MoodEntry } from '../schemas/mood-entry.schema'
import { encodeMoodEntry } from './_encode-mood-entry'

type MoodEntryWithWeather = PrismaMoodEntry & {
  weatherSnapshot?: PrismaWeatherSnapshot | null
}

export class GetMoodEntryUseCase {
  private readonly moodEntryRepository = new MoodEntryRepository()

  execute = async (userId: string, entryId: string): Promise<MoodEntry> => {
    const row = (await this.moodEntryRepository.getUnique({
      where: { id: entryId },
      include: MoodEntryInclude,
    })) as MoodEntryWithWeather | null

    if (!row || row.userId !== userId) {
      throw new DomainError({
        code: 'NOT_FOUND',
        message: 'Entry not found.',
        statusCode: StatusCodes.NOT_FOUND,
      })
    }

    return encodeMoodEntry(row)
  }
}
