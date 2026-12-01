import { describe, expect, it } from 'vitest'
import { flagFixture } from './admin.fixtures'
import { isFlagOff } from './flag-state'

describe('[flag state]', () => {
  const flags = (effective: boolean | string | null) => ({
    asOf: '2026-10-19T12:00:00.000Z',
    flags: [flagFixture({ env: 'QUESTIONS_ENABLED', effective })],
  })

  it('Given a flag the server runs off, should read it as off', () => {
    expect(isFlagOff(flags(false), 'QUESTIONS_ENABLED')).toBe(true)
  })

  it('Given a flag that is on, unknown or not loaded, should not claim it is off', () => {
    expect(isFlagOff(flags(true), 'QUESTIONS_ENABLED')).toBe(false)
    expect(isFlagOff(flags(false), 'AWARENESS_ENABLED')).toBe(false)
    expect(isFlagOff(undefined, 'QUESTIONS_ENABLED')).toBe(false)
  })
})
