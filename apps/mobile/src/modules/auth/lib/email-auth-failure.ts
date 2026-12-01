import { isHttpError } from '@tides/http-client'

export type PasswordRefusal = 'too-short' | 'too-common' | 'looks-like-email'

export type EmailAuthFailure =
  | { kind: 'password-refused'; refusal: PasswordRefusal }
  | { kind: 'email-invalid' }
  | { kind: 'credentials' }
  | { kind: 'code' }
  | { kind: 'rate-limited' }
  | { kind: 'offline' }
  | { kind: 'generic' }

const OFFLINE_CODES = ['NETWORK_ERROR', 'TIMEOUT']

// A refused password arrives under two different status codes: the schema's
// own 400 when it is under the floor, and the policy's 422 when it is a
// guessable string. Both mean the same thing to the person typing.
export const readEmailAuthFailure = (error: unknown): EmailAuthFailure => {
  if (!isHttpError(error)) return { kind: 'generic' }

  if (error.status === 0 || OFFLINE_CODES.includes(error.code)) {
    return { kind: 'offline' }
  }
  if (error.status === 429) return { kind: 'rate-limited' }

  switch (error.code) {
    case 'EMAIL_CREDENTIALS_INVALID':
      return { kind: 'credentials' }
    case 'EMAIL_CODE_INVALID':
      return { kind: 'code' }
    case 'PASSWORD_TOO_COMMON':
      return { kind: 'password-refused', refusal: 'too-common' }
    case 'PASSWORD_LOOKS_LIKE_EMAIL':
      return { kind: 'password-refused', refusal: 'looks-like-email' }
    case 'PASSWORD_TOO_SHORT':
    case 'PASSWORD_TOO_LONG':
      return { kind: 'password-refused', refusal: 'too-short' }
    default:
      break
  }

  if (error.status === 400 && error.code === 'VALIDATION_ERROR') {
    const names = error.message.toLowerCase()
    if (names.includes('email') && !names.includes('password')) {
      return { kind: 'email-invalid' }
    }
    return { kind: 'password-refused', refusal: 'too-short' }
  }

  return { kind: 'generic' }
}
