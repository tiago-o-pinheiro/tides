import { describe, it, expect } from 'vitest'
import {
  nextMoonClauseState,
  parseMoonClauseState,
  type MoonClauseState,
} from './_moon-clause-state'

const EMPTY: MoonClauseState = { offered: [], retired: [] }

describe('[parseMoonClauseState]', () => {
  it('Given no row yet, should read as nothing offered and nothing retired', () => {
    expect(parseMoonClauseState(null)).toEqual(EMPTY)
    expect(parseMoonClauseState('nonsense')).toEqual(EMPTY)
    expect(parseMoonClauseState({ offered: 'full' })).toEqual(EMPTY)
  })

  it('Given values that are not stations, should drop them', () => {
    expect(parseMoonClauseState({ offered: ['full', 'waxingGibbous', 7], retired: ['new'] })).toEqual(
      { offered: ['full'], retired: ['new'] },
    )
  })
})

describe('[nextMoonClauseState]', () => {
  it('Given the clause is offered, should record the station as offered', () => {
    expect(
      nextMoonClauseState(EMPTY, 'full', { moodEligible: true, breaksUnanimity: false }),
    ).toEqual({ offered: ['full'], retired: [] })
  })

  it('Given unanimity breaks after the clause was offered, should retire that station', () => {
    expect(
      nextMoonClauseState({ offered: ['full'], retired: [] }, 'full', {
        moodEligible: false,
        breaksUnanimity: true,
      }),
    ).toEqual({ offered: ['full'], retired: ['full'] })
  })

  it('Given unanimity breaks before the clause was ever offered, should retire nothing', () => {
    const state = { offered: [], retired: [] }
    expect(
      nextMoonClauseState(state, 'full', { moodEligible: false, breaksUnanimity: true }),
    ).toBe(state)
  })

  it('Given a retired station, should never restore it however the data moves later', () => {
    const retired = nextMoonClauseState({ offered: ['full'], retired: [] }, 'full', {
      moodEligible: false,
      breaksUnanimity: true,
    })
    const afterRecovery = nextMoonClauseState(retired, 'full', {
      moodEligible: true,
      breaksUnanimity: false,
    })

    expect(afterRecovery.retired).toEqual(['full'])
  })

  it('Given one station retired, should leave the other three untouched', () => {
    const state = nextMoonClauseState({ offered: ['full', 'new'], retired: [] }, 'full', {
      moodEligible: false,
      breaksUnanimity: true,
    })

    expect(state.retired).toEqual(['full'])
    expect(
      nextMoonClauseState(state, 'new', { moodEligible: true, breaksUnanimity: false }).retired,
    ).toEqual(['full'])
  })
})
