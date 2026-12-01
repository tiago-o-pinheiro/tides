import { afterEach, describe, expect, it, vi } from 'vitest'
import { EMAIL_PROVIDERS, assertEmailConfig, emailConfig } from './config'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[emailConfig]', () => {
  it('Given no EMAIL_PROVIDER, should resolve to the console provider', () => {
    vi.stubEnv('EMAIL_PROVIDER', '')

    expect(emailConfig.provider()).toBe(EMAIL_PROVIDERS.console)
  })

  it('Given EMAIL_PROVIDER in mixed case, should resolve it', () => {
    vi.stubEnv('EMAIL_PROVIDER', 'Resend')

    expect(emailConfig.provider()).toBe(EMAIL_PROVIDERS.resend)
  })
})

describe('[assertEmailConfig]', () => {
  it('Given development with no provider configured, should boot', () => {
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('EMAIL_PROVIDER', '')

    expect(() => assertEmailConfig()).not.toThrow()
  })

  it('Given production on the console provider, should refuse to boot', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('EMAIL_PROVIDER', '')

    expect(() => assertEmailConfig()).toThrow(/production/)
  })

  it('Given production explicitly set to console, should still refuse to boot', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('EMAIL_PROVIDER', 'console')

    expect(() => assertEmailConfig()).toThrow(/production/)
  })

  it('Given a misspelled provider, should refuse to boot rather than fall back to a silent console', () => {
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('EMAIL_PROVIDER', 'resendd')

    expect(() => assertEmailConfig()).toThrow(/not a known provider/)
  })

  it('Given resend without an API key, should refuse to boot', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('EMAIL_PROVIDER', 'resend')
    vi.stubEnv('RESEND_API_KEY', '')
    vi.stubEnv('EMAIL_FROM', 'Tides <hello@example.com>')

    expect(() => assertEmailConfig()).toThrow(/RESEND_API_KEY/)
  })

  it('Given resend without a from address, should refuse to boot', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('EMAIL_PROVIDER', 'resend')
    vi.stubEnv('RESEND_API_KEY', 'key')
    vi.stubEnv('EMAIL_FROM', '')

    expect(() => assertEmailConfig()).toThrow(/EMAIL_FROM/)
  })

  it('Given resend fully configured, should boot', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('EMAIL_PROVIDER', 'resend')
    vi.stubEnv('RESEND_API_KEY', 'key')
    vi.stubEnv('EMAIL_FROM', 'Tides <hello@example.com>')

    expect(() => assertEmailConfig()).not.toThrow()
  })
})
