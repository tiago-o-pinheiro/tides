import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  EMAIL_AUTH_CODE_PEPPER_MIN_LENGTH,
  assertEmailAuthCodePepper,
  emailAuthCodePepper,
} from './config'

const LONG_ENOUGH = 'x'.repeat(EMAIL_AUTH_CODE_PEPPER_MIN_LENGTH)

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[emailAuthCodePepper]', () => {
  it('Given a configured pepper, should use it', () => {
    vi.stubEnv('EMAIL_AUTH_CODE_PEPPER', LONG_ENOUGH)

    expect(emailAuthCodePepper()).toBe(LONG_ENOUGH)
  })

  it('Given development with no pepper, should throw rather than fall back to a value that ships in source', () => {
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('EMAIL_AUTH_CODE_PEPPER', '')

    expect(() => emailAuthCodePepper()).toThrow(/EMAIL_AUTH_CODE_PEPPER/)
  })

  it('Given production with no pepper, should throw rather than key the digests with a value from the repository', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('EMAIL_AUTH_CODE_PEPPER', '')

    expect(() => emailAuthCodePepper()).toThrow(/EMAIL_AUTH_CODE_PEPPER/)
  })

  it('Given two different peppers, should produce different keys — the value is load-bearing', () => {
    vi.stubEnv('EMAIL_AUTH_CODE_PEPPER', LONG_ENOUGH)
    const first = emailAuthCodePepper()
    vi.stubEnv('EMAIL_AUTH_CODE_PEPPER', `${LONG_ENOUGH}-other`)

    expect(emailAuthCodePepper()).not.toBe(first)
  })
})

describe('[assertEmailAuthCodePepper]', () => {
  it('Given production with no pepper, should refuse to boot', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('EMAIL_AUTH_CODE_PEPPER', '')

    expect(() => assertEmailAuthCodePepper()).toThrow(/EMAIL_AUTH_CODE_PEPPER/)
  })

  it('Given development with no pepper, should refuse to boot too', () => {
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('EMAIL_AUTH_CODE_PEPPER', '')

    expect(() => assertEmailAuthCodePepper()).toThrow(/EMAIL_AUTH_CODE_PEPPER/)
  })

  it('Given a pepper too short to be a key, should refuse to boot', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('EMAIL_AUTH_CODE_PEPPER', 'short')

    expect(() => assertEmailAuthCodePepper()).toThrow(/at least/)
  })

  it('Given a long enough pepper, should boot', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('EMAIL_AUTH_CODE_PEPPER', LONG_ENOUGH)

    expect(() => assertEmailAuthCodePepper()).not.toThrow()
  })
})
