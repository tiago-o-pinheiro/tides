import { describe, expect, it } from 'vitest'

import { buildDiaryRows, type DiaryRow } from './diary-rows'
import type { DiaryDay } from './diary-day-view'
import type { DiaryNight } from './diary-night-view'

const NOW = new Date(2026, 9, 15, 12)

const dayKeyOf = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

const day = (daysAgo: number, weekBucket: DiaryDay['weekBucket'] = 'older'): DiaryDay => {
  const date = new Date(NOW.getFullYear(), NOW.getMonth(), NOW.getDate() - daysAgo, 9)
  return {
    id: `entry-${daysAgo}`,
    capturedAt: date.toISOString(),
    captureLocalHour: null,
    dayKey: dayKeyOf(date),
    weekBucket,
    eyebrow: '',
    a11yDate: '',
    isToday: daysAgo === 0,
    mood: 'Good',
    moodIdx: 3,
    excerpt: null,
    title: null,
    labels: [],
  }
}

const night = (
  dayKey: string,
  kind: DiaryNight['kind'] = 'dream',
  weekBucket: DiaryNight['weekBucket'] = 'older',
): DiaryNight => ({
  dayKey,
  weekBucket,
  kind,
  dreamId: kind === 'dream' ? `dream-${dayKey}` : null,
  pending: false,
  eyebrow: '',
  word: '',
  text: '',
  a11yLabel: '',
})

const build = (days: DiaryDay[], nights: DiaryNight[] = []): DiaryRow[] =>
  buildDiaryRows({ days, nights, anniversary: null, currentYear: 2026 })

const kinds = (rows: DiaryRow[]): string[] => rows.map((row) => row.kind)

describe('[buildDiaryRows]', () => {
  it('Given no entries, should build no rows', () => {
    expect(build([])).toEqual([])
  })

  it('Given one entry today, should build its month header, week label and one lone rail card', () => {
    const rows = build([day(0, 'thisWeek')])

    expect(kinds(rows)).toEqual(['month', 'week', 'day'])
    expect(rows[2]).toMatchObject({ railRole: 'only' })
  })

  it('Given ten entries across this week and last week, should label each week once and run the rail first to last', () => {
    const rows = build([0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((ago) => day(ago, ago <= 2 ? 'thisWeek' : ago <= 9 ? 'lastWeek' : 'older')))
    const cards = rows.filter((row) => row.kind === 'day')

    expect(rows.filter((row) => row.kind === 'week')).toHaveLength(2)
    expect(cards[0]).toMatchObject({ railRole: 'first' })
    expect(cards[cards.length - 1]).toMatchObject({ railRole: 'last' })
  })

  it('Given sixty entries across a multi-year archive, should give every month, including the current one, a month header and show the year only when it differs', () => {
    const days = Array.from({ length: 60 }, (_, index) => day(index * 20))
    const rows = build(days)
    const months = rows.filter((row): row is Extract<DiaryRow, { kind: 'month' }> => row.kind === 'month')

    expect(months[0]).toMatchObject({ year: null })
    expect(months.some((month) => month.year !== null)).toBe(true)
    expect(new Set(rows.map((row) => row.key)).size).toBe(rows.length)
  })

  it('Given entries on either side of a month boundary, should start a new month header exactly at the boundary', () => {
    const rows = build([day(14), day(15), day(16)])

    expect(kinds(rows)).toEqual(['month', 'day', 'month', 'day', 'day'])
  })

  it('Given a dream after a day card, should place its night band below that day and above the older day', () => {
    const rows = build([day(0, 'thisWeek'), day(1, 'thisWeek')], [night(day(0).dayKey)])

    expect(kinds(rows).filter((kind) => kind !== 'month' && kind !== 'week')).toEqual(['day', 'night', 'day'])
  })

  it('Given a dream-only night between two days with a gap, should sit in its place between them', () => {
    const rows = build([day(0, 'thisWeek'), day(3, 'thisWeek')], [night(day(2).dayKey)])

    expect(kinds(rows).filter((kind) => kind !== 'month' && kind !== 'week')).toEqual(['day', 'night', 'day'])
  })

  it('Given no entry today, should still put the door at the top', () => {
    const rows = build([day(1, 'thisWeek')], [night(day(0).dayKey, 'door')])

    expect(rows[0]!.kind).toBe('month')
    expect(rows[1]).toMatchObject({ kind: 'night' })
  })

  it('Given a dream-only account, should show nights with their month and no day cards', () => {
    const rows = build([], [night('2026-09-02'), night('2026-08-30')])

    expect(kinds(rows)).toEqual(['month', 'night', 'month', 'night'])
    expect(rows.filter((row) => row.kind === 'night').map((row) => row.key)).toEqual([
      'night-2026-09-02',
      'night-2026-08-30',
    ])
  })

  it('Given the one anniversary, should lead the list with its own row', () => {
    const rows = buildDiaryRows({
      days: [day(0, 'thisWeek')],
      nights: [],
      anniversary: { period: 'week', eyebrow: 'A week ago', day: day(7) },
      currentYear: 2026,
    })

    expect(rows[0]).toMatchObject({ kind: 'anniversary', key: 'anniversary' })
  })

  const afterCardOf = (rows: DiaryRow[]) =>
    rows.flatMap((row) => (row.kind === 'month' || row.kind === 'week' ? [[row.kind, row.afterCard] as const] : []))

  it('Given the first month with no anniversary, should not sit after a card, and the week under it neither', () => {
    expect(afterCardOf(build([day(0, 'thisWeek')]))).toEqual([['month', false], ['week', false]])
  })

  it('Given an anniversary leading the list, should mark the first month as after a card', () => {
    const rows = buildDiaryRows({
      days: [day(0, 'thisWeek')],
      nights: [],
      anniversary: { period: 'week', eyebrow: 'A week ago', day: day(7) },
      currentYear: 2026,
    })

    expect(afterCardOf(rows)[0]).toEqual(['month', true])
  })

  it('Given a month boundary right after a day card, should mark the new month as after a card', () => {
    const rows = build([day(14), day(16)], [night(day(15).dayKey)])
    const months = rows.flatMap((row) => (row.kind === 'month' ? [row.afterCard] : []))

    expect(months).toEqual([false, true])
  })

  it('Given a last-week label under a this-week card, should mark it as after a card', () => {
    const rows = build([day(0, 'thisWeek'), day(9, 'lastWeek')])

    expect(afterCardOf(rows)).toEqual([['month', false], ['week', false], ['week', true]])
  })

  it('Given a door night today and a day yesterday, both this week, should put the week header before the night', () => {
    const rows = build([day(1, 'thisWeek')], [night(day(0).dayKey, 'door', 'thisWeek')])

    expect(kinds(rows)).toEqual(['month', 'week', 'night', 'day'])
    expect(rows[1]).toMatchObject({ kind: 'week', bucket: 'thisWeek', afterCard: false })
  })

  it('Given a night that is the only row in last week, should emit the last-week header before it', () => {
    const rows = build([], [night('2026-10-08', 'dream', 'lastWeek')])

    expect(kinds(rows)).toEqual(['month', 'week', 'night'])
    expect(rows[1]).toMatchObject({ kind: 'week', bucket: 'lastWeek' })
  })

  it('Given a this-week night then a last-week day, should mark the last-week header as after a card', () => {
    const rows = build([day(9, 'lastWeek')], [night(day(0).dayKey, 'door', 'thisWeek')])

    expect(afterCardOf(rows)).toEqual([['month', false], ['week', false], ['week', true]])
  })
})
