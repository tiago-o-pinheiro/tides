import { afterEach, describe, expect, it, vi } from 'vitest'
import { emailAuthConfig } from './config'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[emailAuthConfig.enabled]', () => {
  it('Given no EMAIL_AUTH_ENABLED at all, should read as on — a missing variable must not be an outage', () => {
    vi.stubEnv('EMAIL_AUTH_ENABLED', undefined)

    expect(emailAuthConfig.enabled()).toBe(true)
  })

  it('Given a blank EMAIL_AUTH_ENABLED, should read as on', () => {
    vi.stubEnv('EMAIL_AUTH_ENABLED', '')

    expect(emailAuthConfig.enabled()).toBe(true)
  })

  it.each(['0', 'false', 'FALSE', ' no ', 'off'])(
    'Given EMAIL_AUTH_ENABLED=%s, should read as off',
    (raw) => {
      vi.stubEnv('EMAIL_AUTH_ENABLED', raw)

      expect(emailAuthConfig.enabled()).toBe(false)
    },
  )

  it.each(['1', 'true', 'yes', 'enabled'])(
    'Given EMAIL_AUTH_ENABLED=%s, should read as on',
    (raw) => {
      vi.stubEnv('EMAIL_AUTH_ENABLED', raw)

      expect(emailAuthConfig.enabled()).toBe(true)
    },
  )

  it('Given a misspelt value, should stay on rather than fail closed — a typo may not close sign-up', () => {
    vi.stubEnv('EMAIL_AUTH_ENABLED', 'flase')

    expect(emailAuthConfig.enabled()).toBe(true)
  })

  it('Given the variable changes after first read, should follow it — the value is read per call, not at boot', () => {
    vi.stubEnv('EMAIL_AUTH_ENABLED', 'true')
    expect(emailAuthConfig.enabled()).toBe(true)

    vi.stubEnv('EMAIL_AUTH_ENABLED', 'false')

    expect(emailAuthConfig.enabled()).toBe(false)
  })
})
