import { Models } from '@tides/models'
import { ThreadChoiceRepository } from '../repositories/thread-choice.repository'

const DAY_MS = 24 * 60 * 60 * 1000

export class ResumeThreadUseCase {
  private readonly threadChoiceRepository = new ThreadChoiceRepository()

  execute = async (
    userId: string,
    threadId: string,
    resumedInEntryId: string,
    now: Date = new Date(),
  ): Promise<{ label: string } | null> => {
    const active = await this.threadChoiceRepository.findActive(userId, threadId)
    if (!active || !active.chosenAt) return null
    if (active.chosenAt.getTime() < now.getTime() - Models.KEPT_THREAD_FADE_DAYS * DAY_MS) return null
    const { count } = await this.threadChoiceRepository.markResumed(userId, threadId, resumedInEntryId, now)
    return count === 1 ? { label: active.label } : null
  }
}
