import { describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

import { spacing } from '@tides/styleguide'
import { groupImpressions } from './review-groups'
import { reviewRows } from './review-rows'

const impression = (key: string, group: Models.AwarenessImpressionGroup): Models.AwarenessImpression => ({
  key,
  sentence: { template: 'shift.heavier' },
  evidence: { count: 3, since: '2026-10-01' },
  state: 'unverified',
  group,
})

describe('[groupImpressions]', () => {
  it('Given a mix, should split by group and keep the server order inside each', () => {
    const groups = groupImpressions([
      impression('h1', 'holding'),
      impression('s1', 'shifting'),
      impression('s2', 'shifting'),
      impression('h2', 'holding'),
    ])

    expect(groups.shifting.map((item) => item.key)).toEqual(['s1', 's2'])
    expect(groups.holding.map((item) => item.key)).toEqual(['h1', 'h2'])
  })
})

describe('[reviewRows]', () => {
  const rowsOf = (impressions: Models.AwarenessImpression[]) =>
    reviewRows(groupImpressions(impressions)).map((row) => [row.impression.key, row.gapAbove])

  it('Given cards within a group, should sit them a card gap apart', () => {
    expect(rowsOf([impression('a', 'shifting'), impression('b', 'shifting')])).toEqual([
      ['a', 0],
      ['b', spacing[4]],
    ])
  })

  it('Given two groups, should sit them a card gap apart and read shifting first', () => {
    expect(rowsOf([impression('h', 'holding'), impression('s', 'shifting')])).toEqual([
      ['s', 0],
      ['h', spacing[4]],
    ])
  })

  it('Given several cards across both groups, should space every card alike', () => {
    expect(
      rowsOf([
        impression('h1', 'holding'),
        impression('s1', 'shifting'),
        impression('h2', 'holding'),
        impression('s2', 'shifting'),
      ]),
    ).toEqual([
      ['s1', 0],
      ['s2', spacing[4]],
      ['h1', spacing[4]],
      ['h2', spacing[4]],
    ])
  })

  it('Given only the holding group, should open it flush rather than after a pause', () => {
    expect(rowsOf([impression('h1', 'holding'), impression('h2', 'holding')])).toEqual([
      ['h1', 0],
      ['h2', spacing[4]],
    ])
  })

  it('Given nothing, should draw nothing', () => {
    expect(rowsOf([])).toEqual([])
  })
})
