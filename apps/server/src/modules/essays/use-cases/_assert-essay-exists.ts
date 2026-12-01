import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { getEssayCatalog } from '../adapters/essay-catalog'

export const assertEssayExists = (essayId: string): void => {
  if (getEssayCatalog().knownIds.has(essayId)) return
  throw new DomainError({
    code: 'ESSAY_NOT_FOUND',
    message: 'That essay could not be found.',
    statusCode: StatusCodes.NOT_FOUND,
  })
}
