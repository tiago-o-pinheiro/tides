import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { ThreadChoiceRepository } from '../repositories/thread-choice.repository'

export class DropThreadUseCase {
  private readonly threadChoiceRepository = new ThreadChoiceRepository()

  execute = async (userId: string, threadId: string, now: Date = new Date()): Promise<void> => {
    const row = await this.threadChoiceRepository.getUnique({ where: { id: threadId } })
    if (!row || row.userId !== userId) {
      throw new DomainError({
        code: 'NOT_FOUND',
        message: 'Thread not found.',
        statusCode: StatusCodes.NOT_FOUND,
      })
    }
    await this.threadChoiceRepository.drop(userId, threadId, now)
  }
}
