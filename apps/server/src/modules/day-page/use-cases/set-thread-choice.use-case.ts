import { StatusCodes } from 'http-status-codes'
import type { Models } from '@tides/models'
import { DomainError } from '../../../core/errors/domain-error'
import { UserMemoryFactRepository } from '../../insights/repositories/user-memory-fact.repository'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { ThreadChoiceRepository } from '../repositories/thread-choice.repository'
import { THREAD_CHOICES, type SetThreadChoiceInput } from '../schemas/thread.schema'
import { openThreadLabel } from './_open-thread-label'
import { toThreadOffer } from './_thread-offer'

const notFound = (code: string, message: string): DomainError =>
  new DomainError({ code, message, statusCode: StatusCodes.NOT_FOUND })

export class SetThreadChoiceUseCase {
  private readonly moodEntryRepository = new MoodEntryRepository()
  private readonly userMemoryFactRepository = new UserMemoryFactRepository()
  private readonly threadChoiceRepository = new ThreadChoiceRepository()

  execute = async (
    userId: string,
    moodEntryId: string,
    input: SetThreadChoiceInput,
    now: Date = new Date(),
  ): Promise<Models.ThreadOffer> => {
    if (!THREAD_CHOICES.some((choice) => choice === input.choice)) {
      throw new DomainError({
        code: 'INVALID_THREAD_CHOICE',
        message: "Choice must be 'keep' or 'decline'.",
        statusCode: StatusCodes.BAD_REQUEST,
      })
    }

    const entry = await this.moodEntryRepository.getUnique({
      where: { id: moodEntryId },
      select: { userId: true, safetyFlag: true },
    })
    if (!entry || entry.userId !== userId) throw notFound('NOT_FOUND', 'Entry not found.')
    if (entry.safetyFlag) {
      throw new DomainError({
        code: 'ENTRY_FLAGGED',
        message: 'This entry offers no thread.',
        statusCode: StatusCodes.CONFLICT,
      })
    }

    const existing = await this.threadChoiceRepository.findByEntry(moodEntryId)
    if (existing?.resumedAt) return toThreadOffer(existing)

    const label = existing?.label ?? (await this.currentLabel(moodEntryId))
    if (label === null) throw notFound('NO_OPEN_THREAD', 'This entry offered no thread.')

    if (input.choice === 'keep') {
      if (existing?.activeFor && existing.droppedAt === null) return toThreadOffer(existing)
      return toThreadOffer(await this.threadChoiceRepository.keep(userId, moodEntryId, label, now))
    }

    if (existing?.declinedAt && existing.chosenAt === null) return toThreadOffer(existing)
    return toThreadOffer(await this.threadChoiceRepository.decline(userId, moodEntryId, label, now))
  }

  private currentLabel = async (moodEntryId: string): Promise<string | null> => {
    const fact = await this.userMemoryFactRepository.getOne({
      where: { moodEntryId },
      select: { openThread: true },
    })
    return fact ? openThreadLabel(fact.openThread) : null
  }
}
