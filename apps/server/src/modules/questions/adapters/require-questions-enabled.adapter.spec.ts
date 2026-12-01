import { afterEach, describe, expect, it, vi } from 'vitest'
import { DomainError } from '../../../core/errors/domain-error'
import { requireQuestionsEnabled } from './require-questions-enabled.adapter'

const run = async (): Promise<unknown> =>
  requireQuestionsEnabled.call(undefined as never, {} as never, {} as never)

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[requireQuestionsEnabled]', () => {
  it('Given the flag is unset, should refuse as absent rather than as forbidden', async () => {
    vi.stubEnv('QUESTIONS_ENABLED', undefined)

    await expect(run()).rejects.toMatchObject({
      code: 'QUESTIONS_UNAVAILABLE',
      statusCode: 404,
    })
  })

  it('Given the flag is unset, should refuse with a DomainError so the error handler renders the code', async () => {
    vi.stubEnv('QUESTIONS_ENABLED', 'false')

    await expect(run()).rejects.toBeInstanceOf(DomainError)
  })

  it('Given the flag is lit, should let the request through', async () => {
    vi.stubEnv('QUESTIONS_ENABLED', 'true')

    await expect(run()).resolves.toBeUndefined()
  })
})
