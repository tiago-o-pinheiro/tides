import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { type PasswordRejection } from '../../../services/auth/password'

// One error for every way a sign-in can fail — no row, no password on the row,
// an unconfirmed address, a wrong password. A caller cannot tell them apart,
// which is the point.
export const invalidEmailCredentialsError = (): DomainError =>
  new DomainError({
    code: 'EMAIL_CREDENTIALS_INVALID',
    message: 'That email and password do not match an account.',
    statusCode: StatusCodes.UNAUTHORIZED,
  })

export const invalidEmailAuthCodeError = (): DomainError =>
  new DomainError({
    code: 'EMAIL_CODE_INVALID',
    message: 'That code is not valid. Ask for a new one.',
    statusCode: StatusCodes.BAD_REQUEST,
  })

export const passwordRejectedError = (rejection: PasswordRejection): DomainError =>
  new DomainError({
    code: rejection,
    message: 'That password cannot be used.',
    statusCode: StatusCodes.UNPROCESSABLE_ENTITY,
  })
