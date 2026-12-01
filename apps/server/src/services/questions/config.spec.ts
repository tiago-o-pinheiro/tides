import { afterEach, describe, expect, it, vi } from 'vitest'
import { questionsConfig } from './config'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('[questionsConfig]', () => {
  it('Given no QUESTIONS_ENABLED at all, should read as dark', () => {
    vi.stubEnv('QUESTIONS_ENABLED', undefined)

    expect(questionsConfig.enabled()).toBe(false)
  })

  it('Given a blank QUESTIONS_ENABLED, should read as dark rather than as a set value', () => {
    vi.stubEnv('QUESTIONS_ENABLED', '')

    expect(questionsConfig.enabled()).toBe(false)
  })

  it.each(['false', 'no', '0', 'off', 'TRUEish', 'yes please'])(
    'Given QUESTIONS_ENABLED=%s, should read as dark — anything short of an exact affirmative is off',
    (raw) => {
      vi.stubEnv('QUESTIONS_ENABLED', raw)

      expect(questionsConfig.enabled()).toBe(false)
    },
  )

  it.each(['true', 'TRUE', ' true ', '1', 'yes'])(
    'Given QUESTIONS_ENABLED=%s, should read as lit',
    (raw) => {
      vi.stubEnv('QUESTIONS_ENABLED', raw)

      expect(questionsConfig.enabled()).toBe(true)
    },
  )

  it('Given the value changes after a first read, should follow it — the flag is read per request, never latched at boot', () => {
    vi.stubEnv('QUESTIONS_ENABLED', 'true')
    expect(questionsConfig.enabled()).toBe(true)

    vi.stubEnv('QUESTIONS_ENABLED', 'false')
    expect(questionsConfig.enabled()).toBe(false)
  })
})
