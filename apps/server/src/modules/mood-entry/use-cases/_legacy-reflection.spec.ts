import { describe, it, expect } from 'vitest'
import { LEGACY_REFLECTION_MAX_LENGTH, keepsStoredReflection } from './_legacy-reflection'

const LONG = 'x'.repeat(LEGACY_REFLECTION_MAX_LENGTH) + 'y'.repeat(2000)
const CUT = LONG.slice(0, LEGACY_REFLECTION_MAX_LENGTH)

describe('[keepsStoredReflection]', () => {
  it.each([true, false])(
    'Given a stored reflection within the shipped limit, should never keep it (new build: %s)',
    (clientSendsUntruncatedReflection) => {
      expect(
        keepsStoredReflection({
          stored: 'x'.repeat(LEGACY_REFLECTION_MAX_LENGTH),
          incoming: '',
          clientSendsUntruncatedReflection,
        }),
      ).toBe(false)
    },
  )

  it.each([true, false])(
    'Given an incoming text longer than a shipped build can send, should never keep the stored one (new build: %s)',
    (clientSendsUntruncatedReflection) => {
      expect(
        keepsStoredReflection({
          stored: LONG,
          incoming: 'z'.repeat(LEGACY_REFLECTION_MAX_LENGTH + 1),
          clientSendsUntruncatedReflection,
        }),
      ).toBe(false)
    },
  )

  it.each([
    ['the exact cut', CUT],
    ['a cut one short', CUT.slice(0, -1)],
    ['an edited start', `edited ${CUT.slice(7)}`],
    ['an emptied field', ''],
  ])('Given a shipped build sending %s of a long entry, should keep the stored text', (_label, incoming) => {
    expect(
      keepsStoredReflection({ stored: LONG, incoming, clientSendsUntruncatedReflection: false }),
    ).toBe(true)
  })

  it.each([
    ['the exact cut', CUT, true],
    ['a cut one short', CUT.slice(0, -1), true],
    ['a cut two short', CUT.slice(0, -2), false],
    ['an edited start', `edited ${CUT.slice(7)}`, false],
    ['an emptied field', '', false],
  ])('Given a new build sending %s of a long entry, should answer keep=%s', (_label, incoming, expected) => {
    expect(
      keepsStoredReflection({ stored: LONG, incoming, clientSendsUntruncatedReflection: true }),
    ).toBe(expected)
  })
})
