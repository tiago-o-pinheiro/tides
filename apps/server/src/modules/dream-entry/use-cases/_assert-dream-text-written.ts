import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'

export const assertDreamTextWritten = (text: string): void => {
  if (text.trim().length > 0) return
  throw new DomainError({
    code: 'EMPTY_DREAM',
    message: 'A dream needs a few words.',
    statusCode: StatusCodes.BAD_REQUEST,
  })
}
