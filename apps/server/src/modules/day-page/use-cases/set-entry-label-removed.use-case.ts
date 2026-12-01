import { StatusCodes } from 'http-status-codes'
import type { Models } from '@tides/models'
import { DomainError } from '../../../core/errors/domain-error'
import { UserMemoryFactRepository } from '../../insights/repositories/user-memory-fact.repository'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { LabelMentionRepository } from '../repositories/label-mention.repository'
import { liveLabelsOf } from './_build-day-extras'

const notFound = (code: string, message: string): DomainError =>
  new DomainError({ code, message, statusCode: StatusCodes.NOT_FOUND })

export class SetEntryLabelRemovedUseCase {
  private readonly moodEntryRepository = new MoodEntryRepository()
  private readonly labelMentionRepository = new LabelMentionRepository()
  private readonly userMemoryFactRepository = new UserMemoryFactRepository()

  execute = async (
    userId: string,
    moodEntryId: string,
    labelId: string,
    removed: boolean,
    now: Date = new Date(),
  ): Promise<Models.EntryLabel[]> => {
    const entry = await this.moodEntryRepository.getUnique({
      where: { id: moodEntryId },
      select: { userId: true, reflection: true, safetyFlag: true },
    })
    if (!entry || entry.userId !== userId) throw notFound('NOT_FOUND', 'Entry not found.')

    const found = await this.labelMentionRepository.setRemoved(userId, moodEntryId, labelId, removed, now)
    if (!found) throw notFound('LABEL_NOT_ON_ENTRY', 'This label is not on this entry.')

    const fact = await this.userMemoryFactRepository.getOne({
      where: { moodEntryId },
      select: { themes: true },
    })
    return liveLabelsOf(moodEntryId, entry, fact?.themes ?? [], this.labelMentionRepository)
  }
}
