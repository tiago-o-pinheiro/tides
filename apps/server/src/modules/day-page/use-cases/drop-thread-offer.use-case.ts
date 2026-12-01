import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { UserMemoryFactRepository } from '../../insights/repositories/user-memory-fact.repository'
import { ThreadChoiceRepository } from '../repositories/thread-choice.repository'
import { openThreadLabel } from './_open-thread-label'

export class DropThreadOfferUseCase {
  private readonly entries = new MoodEntryRepository()
  private readonly facts = new UserMemoryFactRepository()
  private readonly choices = new ThreadChoiceRepository()

  execute = async (userId: string, moodEntryId: string, now: Date = new Date()): Promise<void> => {
    const entry = await this.entries.getUnique({ where: { id: moodEntryId }, select: { userId: true } })
    if (!entry || entry.userId !== userId) throw this.notFound()
    const existing = await this.choices.findByEntry(moodEntryId)
    if (existing?.droppedAt) return
    const fact = existing ? null : await this.facts.getOne({ where: { moodEntryId, userId }, select: { openThread: true } })
    const label = existing?.label ?? openThreadLabel(fact?.openThread)
    if (label === null) throw this.notFound()
    await this.choices.dropOffer(userId, moodEntryId, label, now)
  }

  private notFound = (): DomainError =>
    new DomainError({ code: 'NOT_FOUND', message: 'Thread offer not found.', statusCode: StatusCodes.NOT_FOUND })
}
