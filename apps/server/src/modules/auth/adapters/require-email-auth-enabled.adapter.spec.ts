import { afterEach, describe, expect, it, vi } from 'vitest'
import { DomainError } from '../../../core/errors/domain-error'
import { requireEmailAuthEnabled } from './require-email-auth-enabled.adapter'

const run = async (): Promise<unknown> =>
  requireEmailAuthEnabled.call(undefined as never, {} as never, {} as never)

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[requireEmailAuthEnabled]', () => {
  it('Given the flag is unset, should let the request through — the lever defaults to open', async () => {
    vi.stubEnv('EMAIL_AUTH_ENABLED', undefined)

    await expect(run()).resolves.toBeUndefined()
  })

  it('Given the flag is explicitly on, should let the request through', async () => {
    vi.stubEnv('EMAIL_AUTH_ENABLED', 'true')

    await expect(run()).resolves.toBeUndefined()
  })

  it('Given the flag is pulled, should refuse as temporarily unavailable rather than as absent or forbidden', async () => {
    vi.stubEnv('EMAIL_AUTH_ENABLED', 'false')

    await expect(run()).rejects.toMatchObject({
      code: 'EMAIL_AUTH_UNAVAILABLE',
      statusCode: 503,
    })
  })

  it('Given the flag is pulled, should refuse with a DomainError so the error handler renders the code', async () => {
    vi.stubEnv('EMAIL_AUTH_ENABLED', '0')

    await expect(run()).rejects.toBeInstanceOf(DomainError)
  })
})
