import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { findEssayState, nextEssayState, settleEssayState } from './essay-state-transitions'

const NOW = '2026-10-07T10:00:00.000Z'
const EARLIER = '2026-09-01T10:00:00.000Z'

const state = (
  essayId: string,
  pinnedAt: string | null,
  dismissedAt: string | null,
  releasedAt: string | null = null,
): Models.EssayState => ({ essayId, pinnedAt, dismissedAt, releasedAt })

describe('[nextEssayState]', () => {
  it('Given a dismissed essay, should clear the dismissal when it is kept', () => {
    expect(nextEssayState('a', state('a', null, EARLIER), 'keep', NOW)).toEqual(
      state('a', NOW, null),
    )
  })

  it('Given a kept essay, should clear the pin when it is declined', () => {
    expect(nextEssayState('a', state('a', EARLIER, null), 'decline', NOW)).toEqual(
      state('a', null, NOW),
    )
  })

  it('Given a kept essay, should drop only the pin when it is released', () => {
    expect(nextEssayState('a', state('a', EARLIER, null), 'unkeep', NOW)).toEqual(
      state('a', null, null),
    )
  })

  it('Given an earlier keep released for the week, should record the release moment', () => {
    expect(nextEssayState('a', state('a', EARLIER, null), 'unkeep', NOW, true)).toEqual(
      state('a', null, null, NOW),
    )
  })

  it('Given a kept again essay, should clear an earlier release', () => {
    expect(nextEssayState('a', state('a', null, null, EARLIER), 'keep', NOW)).toEqual(
      state('a', NOW, null, null),
    )
  })

  it('Given a decline or a restore, should leave a release as it was', () => {
    expect(nextEssayState('a', state('a', null, null, EARLIER), 'decline', NOW)).toEqual(
      state('a', null, NOW, EARLIER),
    )
    expect(nextEssayState('a', state('a', null, NOW, EARLIER), 'restore', NOW)).toEqual(
      state('a', null, null, EARLIER),
    )
  })

  it('Given a declined essay, should drop only the dismissal when it is brought back', () => {
    expect(nextEssayState('a', state('a', null, EARLIER), 'restore', NOW)).toEqual(
      state('a', null, null),
    )
  })

  it('Given an essay with no record, should still produce a record', () => {
    expect(nextEssayState('a', null, 'keep', NOW)).toEqual(state('a', NOW, null))
    expect(nextEssayState('a', null, 'unkeep', NOW)).toEqual(state('a', null, null))
  })
})

describe('[settleEssayState]', () => {
  it('Given an empty record, should leave the list without it, as the server lists only acted essays', () => {
    const states = [state('a', EARLIER, null), state('b', null, EARLIER)]

    expect(settleEssayState(states, 'a', state('a', null, null))).toEqual([
      state('b', null, EARLIER),
    ])
    expect(settleEssayState(states, 'a', null)).toEqual([state('b', null, EARLIER)])
  })

  it('Given a record that holds only a release, should keep it, as the server lists it', () => {
    expect(settleEssayState([], 'a', state('a', null, null, NOW))).toEqual([
      state('a', null, null, NOW),
    ])
  })

  it('Given a record, should replace the earlier one and touch no other essay', () => {
    const states = [state('a', EARLIER, null), state('b', null, EARLIER)]

    expect(settleEssayState(states, 'a', state('a', null, NOW))).toEqual([
      state('b', null, EARLIER),
      state('a', null, NOW),
    ])
  })
})

describe('[findEssayState]', () => {
  it('Given an unknown essay, should answer null', () => {
    expect(findEssayState([state('a', EARLIER, null)], 'z')).toBeNull()
  })
})
