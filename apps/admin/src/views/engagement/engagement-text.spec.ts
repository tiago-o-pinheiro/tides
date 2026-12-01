import type { Models } from '@tides/models'
import { describe, expect, it } from 'vitest'
import {
  answerParts,
  depthRows,
  gapPoints,
  habitBucket,
  latestFullWeek,
  medianBucket,
  mergeSuppressible,
  suppressibleWeekPoints,
  usualGap,
} from './engagement-text'

const NOW = new Date(2026, 9, 19)

const week = (weekStart: string, partial: boolean, buckets: [number, number, number, number]): Models.AdminWeekCheckIns => ({
  weekStart,
  isoWeek: 'W',
  partial,
  checkIns: 0,
  people: buckets.reduce((sum, count) => sum + count, 0),
  perPerson: null,
  written: 0,
  total: 0,
  daysBuckets: { '1': buckets[0], '2-3': buckets[1], '4-5': buckets[2], '6-7': buckets[3] },
})

describe('[engagement text]', () => {
  it('Given counts per bucket, should find the bucket holding the middle person', () => {
    expect(medianBucket([{ key: 'a', count: 3 }, { key: 'b', count: 2 }, { key: 'c', count: 4 }])).toBe('b')
    expect(medianBucket([{ key: 'a', count: 1 }, { key: 'b', count: 1 }])).toBe('a')
    expect(medianBucket([{ key: 'a', count: 0 }])).toBeNull()
  })

  it('Given weeks with a running one at the end, should read the habit from the last full week', () => {
    const weeks = [week('2026-10-05', false, [2, 14, 3, 2]), week('2026-10-12', true, [13, 0, 0, 0])]
    const latest = latestFullWeek(weeks)
    expect(latest?.weekStart).toBe('2026-10-05')
    expect(latest && habitBucket(latest)?.value).toBe('2–3')
  })

  it('Given gaps between check-ins, should name the usual one', () => {
    const gaps: Models.AdminEngagement['gaps'] = [
      { bucket: '1', count: 385 },
      { bucket: '2', count: 180 },
      { bucket: '3-6', count: 193 },
      { bucket: '7-13', count: 29 },
      { bucket: '14-29', count: 8 },
      { bucket: '30+', count: 0 },
    ]
    expect(usualGap(gaps)).toBe('2')
    expect(gapPoints(gaps)[0]?.value).toBeCloseTo(48.4, 1)
  })

  it('Given weekly people by days, should drop running weeks and label each bar with its people', () => {
    const rows = depthRows([week('2026-07-20', true, [3, 6, 3, 0]), week('2026-07-27', false, [4, 7, 2, 2])], NOW)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ label: '27 Jul', topLabel: '15', values: { '1': 4, '6-7': 2 } })
  })

  it('Given suppressed weeks, should hatch them instead of guessing a value', () => {
    const points = suppressibleWeekPoints(
      [
        { weekStart: '2026-10-05', isoWeek: 'W41', partial: false, value: { suppressed: true } },
        { weekStart: '2026-10-12', isoWeek: 'W42', partial: false, value: { suppressed: false, count: 0 } },
      ],
      NOW,
    )
    expect(points).toEqual([
      { key: '2026-10-05', label: '5 Oct', value: null, hidden: true },
      { key: '2026-10-12', label: '12 Oct', value: 0, hidden: false },
    ])
  })

  it('Given verdicts, should fold undone and other answers into not answered yet, hidden if any part is', () => {
    const shown = answerParts([
      { key: 'confirm', value: { suppressed: false, count: 7 } },
      { key: 'reject', value: { suppressed: false, count: 5 } },
      { key: 'undo', value: { suppressed: false, count: 0 } },
    ])
    expect(shown.map((part) => [part.label, part.value])).toEqual([
      ['Sounds like me', { suppressed: false, count: 7 }],
      ['Not really', { suppressed: false, count: 5 }],
      ['Not answered yet', { suppressed: false, count: 0 }],
    ])
    expect(mergeSuppressible([{ suppressed: false, count: 6 }, { suppressed: true }])).toEqual({ suppressed: true })
  })
})
