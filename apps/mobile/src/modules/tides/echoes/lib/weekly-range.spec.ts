import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import type { TranslateFn } from '../../../language'
import { weeklyRangeLabel } from './weekly-range'

const t = ((key: string, args?: Record<string, string>) =>
  `${key}${args ? ` ${JSON.stringify(args)}` : ''}`) as unknown as TranslateFn
const weekly = (contextJson: Models.InsightItem['contextJson']): Models.InsightItem =>
  ({ id: 'w', title: 'T', body: 'B', contextJson }) as Models.InsightItem

describe('[weeklyRangeLabel]', () => {
  it('Given a completed week, should end on the inclusive last day', () => {
    const label = weeklyRangeLabel(weekly({ weekStart: '2026-10-05', weekEnd: '2026-10-12' }), t)
    expect(label).toContain('"startday":"5"')
    expect(label).toContain('"endday":"11"')
  })

  it('Given a missing or unreadable window, should be null', () => {
    expect(weeklyRangeLabel(weekly(undefined), t)).toBeNull()
    expect(weeklyRangeLabel(weekly({ weekStart: 'nope', weekEnd: '2026-10-12' }), t)).toBeNull()
  })
})
