import { Models } from '@tides/models'
import { ThreadChoiceRepository } from '../repositories/thread-choice.repository'

const DAY_MS = 24 * 60 * 60 * 1000

export class GetKeptThreadUseCase {
  private readonly threadChoiceRepository = new ThreadChoiceRepository()

  execute = async (userId: string, now: Date = new Date()): Promise<Models.KeptThread | null> => {
    const chosenSince = new Date(now.getTime() - Models.KEPT_THREAD_FADE_DAYS * DAY_MS)
    const row = await this.threadChoiceRepository.findKept(userId, chosenSince)
    if (!row || row.chosenAt === null) return null
    return {
      id: row.id,
      label: row.label,
      sourceEntryId: row.moodEntryId,
      chosenAt: row.chosenAt.toISOString(),
    }
  }
}
