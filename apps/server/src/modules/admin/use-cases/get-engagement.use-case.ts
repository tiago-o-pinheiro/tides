import type { Models } from '@tides/models'
import {
  AdminEngagementRepository,
  type AdminSensitiveRow,
  type AdminSensitiveSeries,
} from '../repositories/admin-engagement.repository'
import { pct, round1 } from './_admin-helpers'
import { ADMIN_SUPPRESSION_MIN_PEOPLE, suppressBelowMinimumPeople } from './_admin-suppression'
import {
  ADMIN_DEFAULT_RANGE_DAYS,
  addDays,
  dayKeyOf,
  isoWeekLabel,
  isoWeekStart,
  trailingDaysWindow,
  type AdminDayWindow,
} from './_admin-window'

export const GAP_BUCKETS: readonly Models.AdminGapBucket[] = ['1', '2', '3-6', '7-13', '14-29', '30+']
const QUESTION_OUTCOMES = ['kept']
const CLAIM_VERDICTS = ['confirm', 'reject', 'undo']
const OPPORTUNITY_STATUSES = ['shown', 'acted']

type WindowWeek = { weekStart: string; isoWeek: string; partial: boolean }

const weeksOf = (window: AdminDayWindow, today: Date): WindowWeek[] => {
  const weeks: WindowWeek[] = []
  for (let start = isoWeekStart(window.start); start <= today; start = addDays(start, 7)) {
    const partial = start < window.start || addDays(start, 6) >= today
    weeks.push({ weekStart: dayKeyOf(start), isoWeek: isoWeekLabel(start), partial })
  }
  return weeks
}

const suppressedRow = (rows: readonly AdminSensitiveRow[], series: AdminSensitiveSeries, key: string) => {
  const row = rows.find((entry) => entry.series === series && entry.key === key)
  return suppressBelowMinimumPeople(row?.count ?? 0, row?.people ?? 0)
}

const suppressedKeys = (
  rows: readonly AdminSensitiveRow[],
  series: AdminSensitiveSeries,
  knownKeys: readonly string[],
): Models.AdminSuppressibleKey[] => {
  const found = rows.filter((row) => row.series === series).map((row) => row.key)
  const keys = [...knownKeys, ...found.filter((key) => !knownKeys.includes(key)).sort()]
  return keys.map((key) => ({ key, value: suppressedRow(rows, series, key) }))
}

const suppressedWeeks = (
  rows: readonly AdminSensitiveRow[],
  series: AdminSensitiveSeries,
  weeks: readonly WindowWeek[],
): Models.AdminSuppressibleWeek[] =>
  weeks.map((week) => ({ ...week, value: suppressedRow(rows, series, week.weekStart) }))

export class GetEngagementUseCase {
  private readonly repository = new AdminEngagementRepository()

  execute = async (
    query: Models.AdminRangeQuery,
    now: Date = new Date(),
  ): Promise<Models.AdminEngagement> => {
    const range = query.range ?? ADMIN_DEFAULT_RANGE_DAYS
    const window = trailingDaysWindow(range, now)
    const today = new Date(`${window.endDay}T00:00:00.000Z`)
    const weeks = weeksOf(window, today)

    const [weekly, reflections, gaps, essays, sensitive] = await Promise.all([
      this.repository.getWeeklyCheckIns(window.startDay),
      this.repository.getReflectionCounts(window.startDay),
      this.repository.getCheckInGaps(window.startDay),
      this.repository.getEssayCounts(window.start),
      this.repository.getSensitiveCounts(window.start),
    ])

    return {
      asOf: now.toISOString(),
      range,
      window: { startDay: window.startDay, endDay: window.endDay },
      suppressionMinPeople: ADMIN_SUPPRESSION_MIN_PEOPLE,
      checkInsPerWeek: weeks.map((week) => {
        const row = weekly.find((entry) => entry.weekStart === week.weekStart)
        const checkIns = row?.checkIns ?? 0
        const people = row?.people ?? 0
        return {
          ...week,
          checkIns,
          people,
          perPerson: people === 0 ? null : round1(checkIns / people),
          written: row?.written ?? 0,
          total: checkIns,
          daysBuckets: {
            '1': row?.oneDay ?? 0,
            '2-3': row?.twoToThreeDays ?? 0,
            '4-5': row?.fourToFiveDays ?? 0,
            '6-7': row?.sixToSevenDays ?? 0,
          },
        }
      }),
      reflections: {
        written: reflections.written,
        empty: reflections.total - reflections.written,
        total: reflections.total,
        writtenPct: reflections.total === 0 ? null : pct(reflections.written, reflections.total),
      },
      gaps: GAP_BUCKETS.map((bucket) => ({
        bucket,
        count: gaps.find((row) => row.bucket === bucket)?.count ?? 0,
      })),
      dreamsPerWeek: suppressedWeeks(sensitive, 'dreams', weeks),
      essays,
      questionSets: suppressedKeys(sensitive, 'questions', QUESTION_OUTCOMES),
      awareness: {
        hypothesesOffered: suppressedRow(sensitive, 'hypotheses', 'offered'),
        claims: suppressedKeys(sensitive, 'claims', CLAIM_VERDICTS),
        opportunities: suppressedKeys(sensitive, 'opportunities', OPPORTUNITY_STATUSES),
      },
      memoryRecordsPerWeek: suppressedWeeks(sensitive, 'memory', weeks),
    }
  }
}
