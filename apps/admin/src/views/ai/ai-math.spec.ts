import type { Models } from '@tides/models'
import { describe, expect, it } from 'vitest'
import { modelSeries } from './ai-families'
import {
  callRows,
  countedSinceText,
  familyTotals,
  fallbackPoints,
  monthSpanText,
  monthToDate,
  projectionRows,
  usualFallbackShare,
} from './ai-math'

const NOW = new Date('2026-10-19T12:00:00.000Z')

const row = (overrides: Partial<Models.AdminAiUsageRow>): Models.AdminAiUsageRow => ({
  day: '2026-10-18',
  surface: 'insight-daily',
  family: 'daily-insight',
  provider: 'openai',
  model: 'gpt-4.1-mini',
  calls: 1,
  failures: 0,
  promptTokens: 0,
  completionTokens: 0,
  spendUsd: 0.01,
  ...overrides,
})

const usage = (overrides: Partial<Models.AdminAiUsage> = {}): Models.AdminAiUsage => ({
  asOf: NOW.toISOString(),
  range: 7,
  window: { startDay: '2026-10-13', endDay: '2026-10-19' },
  pricesAsOf: '2026-10-19',
  spendBasis: 'list-price-without-cache-discount',
  prices: [],
  days: [],
  byModel: [],
  totals: { calls: 0, failures: 0, promptTokens: 0, completionTokens: 0, spendUsd: 0, unpricedModels: [] },
  fallback: [],
  projection: {
    users: 1000,
    windowDays: 30,
    spendUsd: 0,
    checkInMau: 40,
    perUserUsd: 0,
    projectedUsd: 0,
    smallSample: false,
    usageHistoryStartsOn: '2026-10-01',
    ...overrides.projection,
  },
  ...overrides,
})

describe('[AI & cost maths]', () => {
  it('Given days before counting began, should leave them blank rather than zero', () => {
    const rows = callRows(
      usage({
        days: [row({ day: '2026-10-16', calls: 4 }), row({ day: '2026-10-16', family: 'memory', calls: 2 })],
        projection: { ...usage().projection, usageHistoryStartsOn: '2026-10-15' },
      }),
      NOW,
    )
    expect(rows).toHaveLength(7)
    expect(rows[0]?.values).toEqual({})
    expect(rows[3]?.values).toEqual({ 'daily-insight': 4, memory: 2 })
    expect(
      countedSinceText(usage({ projection: { ...usage().projection, usageHistoryStartsOn: '2026-10-15' } }), NOW),
    ).toBe('Counted since 15 Oct.')
    expect(countedSinceText(usage(), NOW)).toBeNull()
  })

  it('Given a surface with no family, should total it under Other', () => {
    const totals = familyTotals(usage({ days: [row({ calls: 3 }), row({ family: null, surface: 'probe', calls: 2 })] }))
    expect(totals['daily-insight']).toBe(3)
    expect(totals['other']).toBe(2)
    expect(totals['natal-story']).toBe(0)
  })

  it("Given the past days' fallback, should take the usual share as the median before today", () => {
    const fallback = [
      { day: '2026-10-16', cadence: 'daily', canned: 1, total: 10 },
      { day: '2026-10-17', cadence: 'daily', canned: 3, total: 10 },
      { day: '2026-10-17', cadence: 'weekly', canned: 0, total: 10 },
      { day: '2026-10-18', cadence: 'daily', canned: 2, total: 10 },
      { day: '2026-10-19', cadence: 'daily', canned: 9, total: 10 },
    ]
    expect(usualFallbackShare(usage({ fallback }))).toBe(15)
    const points = fallbackPoints(usage({ fallback }), NOW, true)
    expect(points.at(-1)).toMatchObject({ canned: 9, total: 10, marked: true })
    expect(points[0]?.values.share).toBeNull()
  })

  it('Given a month in progress, should total priced spend since the first and name the unpriced', () => {
    const month = monthToDate(
      usage({
        window: { startDay: '2026-09-20', endDay: '2026-10-19' },
        days: [
          row({ day: '2026-09-30', spendUsd: 5 }),
          row({ day: '2026-10-01', spendUsd: 1.5 }),
          row({ day: '2026-10-02', model: 'o4-preview', spendUsd: null }),
        ],
      }),
    )
    expect(month).toEqual({ startDay: '2026-10-01', endDay: '2026-10-19', spend: 1.5, unpriced: ['o4-preview'] })
    expect(monthSpanText('2026-10-01', '2026-10-19')).toBe('1 to 19 October')
    expect(monthSpanText('2026-10-01', '2026-10-01')).toBe('1 October')
  })

  it('Given spend over 30 days, should price each family per person who checked in, then at scale', () => {
    const rows = projectionRows(
      usage({
        days: [
          row({ spendUsd: 2 }),
          row({ family: 'natal-story', surface: 'natal-story', model: 'gpt-4.1', spendUsd: 6 }),
          row({ family: 'memory', model: 'o4-preview', spendUsd: null }),
        ],
      }),
    )
    expect(rows.map((entry) => entry.key)).toEqual(['daily-insight', 'memory', 'natal-story', 'all'])
    expect(rows.at(-1)).toMatchObject({ perPerson: 0.2, atScale: 200, unpriced: true })
    expect(rows[0]).toMatchObject({ perPerson: 0.05, atScale: 50, unpriced: false })
  })

  it('Given models in any order, should keep the two in use first and their colours fixed', () => {
    expect(modelSeries(['o4-preview', 'gpt-4.1', 'gpt-4.1-mini', 'gpt-4o-mini']).map((entry) => [entry.key, entry.tone])).toEqual([
      ['gpt-4.1-mini', 'data-1'],
      ['gpt-4.1', 'data-2'],
      ['gpt-4o-mini', 'data-3'],
      ['o4-preview', 'data-5'],
    ])
  })
})
