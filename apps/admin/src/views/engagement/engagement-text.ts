import type { Models } from '@tides/models'
import { countNoun, formatCount, formatDay, formatPct, sharePct } from '../../core/format'
import type { BarPoint } from '../../ui/bar-series'
import type { SplitBarPart } from '../../ui/split-bar'
import type { StackRow, StackSeries } from '../../ui/stacked-bar'
import type { Tone } from '../../tones'

type DaysBucket = keyof Models.AdminWeekDaysBuckets

export const DAYS_BUCKETS: ReadonlyArray<StackSeries & { key: DaysBucket; tone: Tone; value: string }> = [
  { key: '1', label: '1 day', value: '1', tone: 'bar-4' },
  { key: '2-3', label: '2 to 3 days', value: '2–3', tone: 'bar-3' },
  { key: '4-5', label: '4 to 5 days', value: '4–5', tone: 'bar-2' },
  { key: '6-7', label: '6 to 7 days', value: '6–7', tone: 'bar-1' },
]

export const GAP_LABELS: Record<Models.AdminGapBucket, string> = {
  '1': '1 day',
  '2': '2 days',
  '3-6': '3–6 days',
  '7-13': '7–13 days',
  '14-29': '14–29 days',
  '30+': '30+ days',
}

const GAP_AXIS_LABELS: Record<Models.AdminGapBucket, string> = {
  '1': '1',
  '2': '2',
  '3-6': '3–6',
  '7-13': '7–13',
  '14-29': '14–29',
  '30+': '30+',
}

export const fullWeeks = <T extends { partial: boolean }>(weeks: readonly T[]): T[] =>
  weeks.filter((week) => !week.partial)

export const medianBucket = <K extends string>(
  buckets: ReadonlyArray<{ key: K; count: number }>,
): K | null => {
  const total = buckets.reduce((sum, bucket) => sum + bucket.count, 0)
  if (total === 0) return null
  let seen = 0
  for (const bucket of buckets) {
    seen += bucket.count
    if (seen * 2 >= total) return bucket.key
  }
  return null
}

export const latestFullWeek = (
  weeks: readonly Models.AdminWeekCheckIns[],
): Models.AdminWeekCheckIns | null => fullWeeks(weeks).at(-1) ?? null

export const habitBucket = (week: Models.AdminWeekCheckIns): (typeof DAYS_BUCKETS)[number] | null => {
  const key = medianBucket(DAYS_BUCKETS.map((bucket) => ({ key: bucket.key, count: week.daysBuckets[bucket.key] })))
  return DAYS_BUCKETS.find((bucket) => bucket.key === key) ?? null
}

export const usualGap = (gaps: Models.AdminEngagement['gaps']): Models.AdminGapBucket | null =>
  medianBucket(gaps.map((gap) => ({ key: gap.bucket, count: gap.count })))

export const depthRows = (weeks: readonly Models.AdminWeekCheckIns[], now: Date): StackRow[] =>
  fullWeeks(weeks).map((week) => ({
    key: week.weekStart,
    label: formatDay(week.weekStart, now),
    values: Object.fromEntries(DAYS_BUCKETS.map((bucket) => [bucket.key, week.daysBuckets[bucket.key]])),
    topLabel: formatCount(week.people),
  }))

export const depthTooltip = (row: StackRow): string[] => {
  const people = DAYS_BUCKETS.reduce((sum, bucket) => sum + (row.values[bucket.key] ?? 0), 0)
  return [
    `Week of ${row.label}, ${countNoun(people, 'person', 'people')}`,
    ...DAYS_BUCKETS.map((bucket) => {
      const count = row.values[bucket.key] ?? 0
      return `${bucket.label}: ${formatCount(count)}, ${formatPct(sharePct(count, people))}`
    }),
  ]
}

export const gapPoints = (gaps: Models.AdminEngagement['gaps']): BarPoint[] => {
  const total = gaps.reduce((sum, gap) => sum + gap.count, 0)
  return gaps.map((gap) => ({
    key: gap.bucket,
    label: GAP_AXIS_LABELS[gap.bucket],
    value: total === 0 ? 0 : (gap.count / total) * 100,
  }))
}

export const writtenPoints = (weeks: readonly Models.AdminWeekCheckIns[], now: Date) =>
  fullWeeks(weeks).map((week) => ({
    key: week.weekStart,
    label: formatDay(week.weekStart, now),
    values: { written: sharePct(week.written, week.total) },
    written: week.written,
    total: week.total,
    people: week.people,
  }))

export const suppressibleWeekPoints = (
  weeks: readonly Models.AdminSuppressibleWeek[],
  now: Date,
): BarPoint[] =>
  fullWeeks(weeks).map((week) => ({
    key: week.weekStart,
    label: formatDay(week.weekStart, now),
    value: week.value.suppressed ? null : week.value.count,
    hidden: week.value.suppressed,
  }))

const valueOf = (
  entries: readonly Models.AdminSuppressibleKey[],
  key: string,
): Models.AdminSuppressibleCount =>
  entries.find((entry) => entry.key === key)?.value ?? { suppressed: false, count: 0 }

export const mergeSuppressible = (
  values: readonly Models.AdminSuppressibleCount[],
): Models.AdminSuppressibleCount =>
  values.some((value) => value.suppressed)
    ? { suppressed: true }
    : { suppressed: false, count: values.reduce((sum, value) => sum + (value.suppressed ? 0 : value.count), 0) }

const ANSWERED = new Set(['confirm', 'reject'])

export const answerParts = (claims: readonly Models.AdminSuppressibleKey[]): SplitBarPart[] => [
  { key: 'confirm', label: 'Sounds like me', value: valueOf(claims, 'confirm'), tone: 'data-1' },
  { key: 'reject', label: 'Not really', value: valueOf(claims, 'reject'), tone: 'data-4' },
  {
    key: 'unanswered',
    label: 'Not answered yet',
    value: mergeSuppressible(claims.filter((claim) => !ANSWERED.has(claim.key)).map((claim) => claim.value)),
    tone: 'neutral',
  },
]
