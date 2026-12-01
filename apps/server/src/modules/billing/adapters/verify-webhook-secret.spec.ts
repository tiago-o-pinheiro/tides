import { describe, it, expect } from 'vitest'
import { isWebhookAuthorized } from './verify-webhook-secret'

const SECRET = 'shared-webhook-secret'

describe('[isWebhookAuthorized]', () => {
  it('Given a header matching the expected secret, should authorize', () => {
    expect(isWebhookAuthorized(SECRET, SECRET)).toBe(true)
  })

  it('Given a header that differs from the expected secret, should reject', () => {
    expect(isWebhookAuthorized('wrong', SECRET)).toBe(false)
  })

  it('Given a header of a different length, should reject without throwing', () => {
    expect(isWebhookAuthorized('short', SECRET)).toBe(false)
  })

  it('Given an absent header, should reject', () => {
    expect(isWebhookAuthorized(undefined, SECRET)).toBe(false)
    expect(isWebhookAuthorized('', SECRET)).toBe(false)
  })

  it('Given an unset expected secret, should fail closed and reject', () => {
    expect(isWebhookAuthorized(SECRET, undefined)).toBe(false)
    expect(isWebhookAuthorized(SECRET, '')).toBe(false)
  })
})
