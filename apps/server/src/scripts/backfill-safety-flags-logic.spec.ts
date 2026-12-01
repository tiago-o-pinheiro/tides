import { describe, it, expect } from 'vitest'
import {
  flaggedUpdateFor,
  qualifiesForScreening,
  selectRowsToScreen,
  type BackfillCandidate,
} from './backfill-safety-flags-logic'

const row = (overrides: Partial<BackfillCandidate>): BackfillCandidate => ({
  id: 'entry-1',
  reflection: 'a calm day',
  safetyFlag: false,
  ...overrides,
})

describe('[qualifiesForScreening]', () => {
  it('Given an unflagged row with a non-empty reflection, should qualify', () => {
    expect(qualifiesForScreening(row({}))).toBe(true)
  })

  it('Given an already-flagged row, should not qualify', () => {
    expect(qualifiesForScreening(row({ safetyFlag: true }))).toBe(false)
  })

  it('Given an empty reflection, should not qualify', () => {
    expect(qualifiesForScreening(row({ reflection: '' }))).toBe(false)
  })

  it('Given a whitespace-only reflection, should not qualify', () => {
    expect(qualifiesForScreening(row({ reflection: '   \n\t ' }))).toBe(false)
  })
})

describe('[selectRowsToScreen]', () => {
  it('Given a mixed set, should keep only unflagged rows with substantive reflections', () => {
    const rows = [
      row({ id: 'keep-1' }),
      row({ id: 'skip-flagged', safetyFlag: true }),
      row({ id: 'skip-empty', reflection: '  ' }),
      row({ id: 'keep-2', reflection: 'restless night' }),
    ]

    expect(selectRowsToScreen(rows).map((r) => r.id)).toEqual(['keep-1', 'keep-2'])
  })

  it('Given a second pass over rows already flagged by a first pass, should select nothing', () => {
    const firstPass = selectRowsToScreen([row({ id: 'a' }), row({ id: 'b' })])
    const afterFirstPass = firstPass.map((r) => ({ ...r, safetyFlag: true }))

    expect(selectRowsToScreen(afterFirstPass)).toEqual([])
  })
})

describe('[flaggedUpdateFor]', () => {
  it('Given a flagged screening result, should produce an update setting safetyFlag true on that row only', () => {
    expect(flaggedUpdateFor(row({ id: 'entry-9' }), true)).toEqual({
      where: { id: 'entry-9' },
      data: { safetyFlag: true },
    })
  })

  it('Given a clean screening result, should produce no update', () => {
    expect(flaggedUpdateFor(row({}), false)).toBeNull()
  })
})
