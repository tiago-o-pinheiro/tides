import { StatusCodes } from 'http-status-codes'
import type { Models } from '@tides/models'
import { DomainError } from '../../../core/errors/domain-error'
import { LabelMentionRepository, type LabelPageCursor } from '../repositories/label-mention.repository'
import { UserLabelRepository } from '../repositories/user-label.repository'
import { LABEL_PAGE_LIMIT_DEFAULT, type LabelPageQuery } from '../schemas/day-extras.schema'
import { decodeLabelPageCursor, encodeLabelPageCursor } from './_label-page-cursor'

const notFound = (): DomainError =>
  new DomainError({ code: 'NOT_FOUND', message: 'Label not found.', statusCode: StatusCodes.NOT_FOUND })

const badCursor = (): DomainError =>
  new DomainError({ code: 'INVALID_CURSOR', message: 'Malformed cursor.', statusCode: StatusCodes.BAD_REQUEST })

export class GetLabelPageUseCase {
  private readonly userLabelRepository = new UserLabelRepository()
  private readonly labelMentionRepository = new LabelMentionRepository()

  execute = async (userId: string, labelId: string, query: LabelPageQuery): Promise<Models.LabelPage> => {
    const label = await this.userLabelRepository.getUnique({
      where: { id: labelId },
      select: { id: true, userId: true, kind: true, key: true, display: true },
    })
    if (!label || label.userId !== userId) throw notFound()

    let after: LabelPageCursor | null = null
    if (query.cursor !== undefined) {
      after = decodeLabelPageCursor(query.cursor)
      if (after === null) throw badCursor()
    }

    const limit = query.limit ?? LABEL_PAGE_LIMIT_DEFAULT
    const fetched = await this.labelMentionRepository.pageForLabel(userId, labelId, after, limit + 1)
    const page = fetched.slice(0, limit)
    const last = page[page.length - 1]

    return {
      label: { labelId: label.id, kind: label.kind, key: label.key, display: label.display },
      rows: page.map((mention) => ({
        moodEntryId: mention.moodEntry.id,
        capturedAt: mention.capturedAt.toISOString(),
        localDayKey: mention.moodEntry.localDayKey,
        moodSlot: mention.moodEntry.moodSlot,
        descriptor: mention.moodEntry.descriptor,
        intensity: mention.moodEntry.intensity,
        span: mention.span,
      })),
      nextCursor:
        fetched.length > limit && last
          ? encodeLabelPageCursor({ capturedAt: last.capturedAt, id: last.id })
          : null,
    }
  }
}
