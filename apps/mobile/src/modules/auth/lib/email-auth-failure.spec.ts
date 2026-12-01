import { describe, expect, it } from 'vitest'
import { HttpError } from '@tides/http-client'
import { readEmailAuthFailure } from './email-auth-failure'

const httpError = (status: number, code: string, message = 'nope'): HttpError =>
  new HttpError({ status, code, message })

describe('[readEmailAuthFailure]', () => {
  it('Given a password under the floor, should read the schema’s 400 as a refused password rather than a broken request', () => {
    expect(
      readEmailAuthFailure(
        httpError(
          400,
          'VALIDATION_ERROR',
          'body/password must NOT have fewer than 10 characters',
        ),
      ),
    ).toEqual({ kind: 'password-refused', refusal: 'too-short' })
  })

  it('Given a guessable password, should read the policy’s 422 as the same species of refusal under a different status', () => {
    expect(readEmailAuthFailure(httpError(422, 'PASSWORD_TOO_COMMON'))).toEqual({
      kind: 'password-refused',
      refusal: 'too-common',
    })
    expect(
      readEmailAuthFailure(httpError(422, 'PASSWORD_LOOKS_LIKE_EMAIL')),
    ).toEqual({ kind: 'password-refused', refusal: 'looks-like-email' })
  })

  it('Given a malformed address, should name the email rather than blame the password', () => {
    expect(
      readEmailAuthFailure(
        httpError(400, 'VALIDATION_ERROR', 'body/email must match format "email"'),
      ),
    ).toEqual({ kind: 'email-invalid' })
  })

  it('Given a wrong code and a wrong password, should keep them apart — they have different recoveries', () => {
    expect(readEmailAuthFailure(httpError(400, 'EMAIL_CODE_INVALID'))).toEqual({
      kind: 'code',
    })
    expect(
      readEmailAuthFailure(httpError(401, 'EMAIL_CREDENTIALS_INVALID')),
    ).toEqual({ kind: 'credentials' })
  })

  it('Given the network rather than the form is at fault, should say so separately from a rate limit', () => {
    expect(readEmailAuthFailure(httpError(0, 'NETWORK_ERROR'))).toEqual({
      kind: 'offline',
    })
    expect(readEmailAuthFailure(httpError(0, 'TIMEOUT'))).toEqual({ kind: 'offline' })
    expect(readEmailAuthFailure(httpError(429, 'RATE_LIMITED'))).toEqual({
      kind: 'rate-limited',
    })
  })

  it('Given something that is not an HTTP failure at all, should fall back rather than guess', () => {
    expect(readEmailAuthFailure(new Error('boom'))).toEqual({ kind: 'generic' })
    expect(readEmailAuthFailure(httpError(500, 'INTERNAL'))).toEqual({
      kind: 'generic',
    })
  })
})
