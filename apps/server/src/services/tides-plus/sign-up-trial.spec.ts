import { describe, it, expect, afterEach, vi } from 'vitest'
import { TRIAL_DAYS } from './config'
import { signUpTrialEndsAt } from './sign-up-trial'

const NOW = new Date('2026-09-06T10:00:00.000Z')

describe('[signUpTrialEndsAt]', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('Given Tides+ is free while small, should grant no trial so no client announces one it cannot end', () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'true')

    expect(signUpTrialEndsAt(NOW)).toBeNull()
  })

  it('Given Tides+ is charging again, should grant a trial ending TRIAL_DAYS after the sign-up instant', () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'false')

    const granted = signUpTrialEndsAt(NOW)

    expect(granted).not.toBeNull()
    expect(granted?.getTime()).toBe(NOW.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000)
  })

  it('Given the flag is unset, should behave as if Tides+ is charging', () => {
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', '')

    expect(signUpTrialEndsAt(NOW)).not.toBeNull()
  })
})
