import { StatusCodes } from 'http-status-codes'
import type { Models } from '@tides/models'
import { DomainError } from '../../../core/errors/domain-error'
import { UserRepository } from '../../auth/repositories/user.repository'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { EntryReplyRepository } from '../repositories/entry-reply.repository'
import { buildDayExtras } from './_build-day-extras'
import { fillUnansweredTurns } from './fill-unanswered-turns'

const notFound = (): DomainError =>
  new DomainError({ code: 'NOT_FOUND', message: 'Entry not found.', statusCode: StatusCodes.NOT_FOUND })

export class GetDayExtrasUseCase {
  private readonly moodEntryRepository = new MoodEntryRepository()
  private readonly userRepository = new UserRepository()
  private readonly entryReplyRepository = new EntryReplyRepository()

  execute = async (userId: string, moodEntryId: string, now: Date = new Date()): Promise<Models.DayExtras> => {
    const entry = await this.moodEntryRepository.getUnique({
      where: { id: moodEntryId },
      select: { userId: true, reflection: true, safetyFlag: true },
    })
    if (!entry || entry.userId !== userId) throw notFound()
    const user = await this.userRepository.getUnique({
      where: { id: userId },
      select: { email: true, aiReflectionsEnabled: true },
    })
    if (!user) throw notFound()

    await fillUnansweredTurns(moodEntryId, now, this.entryReplyRepository)
    const replies = await this.entryReplyRepository.listByEntry(moodEntryId)
    return buildDayExtras(moodEntryId, entry, user, replies)
  }
}
