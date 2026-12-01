import type { DiaryDay } from './diary-day-view'
import type { DiaryNight } from './diary-night-view'
import type { AnniversaryPeriod } from '../anniversary'

export type RailRole = 'first' | 'middle' | 'last' | 'only'

export type DiaryAnniversary = {
  period: AnniversaryPeriod
  eyebrow: string
  day: DiaryDay
}

export type DiaryRow =
  | { kind: 'anniversary'; anniversary: DiaryAnniversary; key: string }
  | { kind: 'month'; monthIndex: number; year: number | null; afterCard: boolean; key: string }
  | { kind: 'week'; bucket: 'thisWeek' | 'lastWeek'; afterCard: boolean; key: string }
  | { kind: 'day'; day: DiaryDay; railRole: RailRole; key: string }
  | { kind: 'night'; night: DiaryNight; railRole: RailRole; key: string }

type BuildDiaryRowsArgs = {
  days: readonly DiaryDay[]
  nights: readonly DiaryNight[]
  anniversary: DiaryAnniversary | null
  currentYear: number
}

const monthOf = (dayKey: string): { key: string; monthIndex: number; year: number } | null => {
  const year = Number(dayKey.slice(0, 4))
  const month = Number(dayKey.slice(5, 7))
  if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) return null
  return { key: dayKey.slice(0, 7), monthIndex: month - 1, year }
}

const compareDesc = (left: string, right: string): number => (left === right ? 0 : left < right ? 1 : -1)

export const buildDiaryRows = ({ days, nights, anniversary, currentYear }: BuildDiaryRowsArgs): DiaryRow[] => {
  const orderedNights = [...nights].sort((a, b) => compareDesc(a.dayKey, b.dayKey))
  const body: DiaryRow[] = []
  let nextNight = 0
  let lastMonthKey: string | null = null
  let lastWeekBucket: 'thisWeek' | 'lastWeek' | null = null

  const ensureMonth = (dayKey: string): void => {
    const month = monthOf(dayKey)
    if (month === null || month.key === lastMonthKey) return
    lastMonthKey = month.key
    body.push({
      kind: 'month',
      monthIndex: month.monthIndex,
      year: month.year === currentYear ? null : month.year,
      afterCard: false,
      key: `month-${month.key}`,
    })
  }
  const ensureWeek = (bucket: DiaryDay['weekBucket']): void => {
    if (bucket === 'older' || bucket === lastWeekBucket) return
    lastWeekBucket = bucket
    body.push({ kind: 'week', bucket, afterCard: false, key: `week-${bucket}` })
  }
  const pushNight = (night: DiaryNight): void => {
    ensureMonth(night.dayKey)
    ensureWeek(night.weekBucket)
    body.push({ kind: 'night', night, railRole: 'middle', key: `night-${night.dayKey}` })
  }
  const flushNightsNewerThan = (dayKey: string): void => {
    while (nextNight < orderedNights.length && orderedNights[nextNight]!.dayKey > dayKey) {
      pushNight(orderedNights[nextNight]!)
      nextNight += 1
    }
  }
  const flushNightsOn = (dayKey: string): void => {
    while (nextNight < orderedNights.length && orderedNights[nextNight]!.dayKey === dayKey) {
      pushNight(orderedNights[nextNight]!)
      nextNight += 1
    }
  }

  days.forEach((day, index) => {
    flushNightsNewerThan(day.dayKey)
    ensureMonth(day.dayKey)
    ensureWeek(day.weekBucket)
    body.push({ kind: 'day', day, railRole: 'middle', key: day.id })
    const following = days[index + 1]
    if (following === undefined || following.dayKey !== day.dayKey) flushNightsOn(day.dayKey)
  })
  while (nextNight < orderedNights.length) {
    pushNight(orderedNights[nextNight]!)
    nextNight += 1
  }

  const railed = body.filter((row) => row.kind === 'day' || row.kind === 'night')
  railed.forEach((row, index) => {
    if (row.kind !== 'day' && row.kind !== 'night') return
    row.railRole =
      railed.length === 1 ? 'only' : index === 0 ? 'first' : index === railed.length - 1 ? 'last' : 'middle'
  })

  const head: DiaryRow[] =
    anniversary === null ? [] : [{ kind: 'anniversary', anniversary, key: 'anniversary' }]
  const rows = [...head, ...body]
  rows.forEach((row, index) => {
    if (row.kind !== 'month' && row.kind !== 'week') return
    const previous = rows[index - 1]
    row.afterCard = previous !== undefined && previous.kind !== 'month' && previous.kind !== 'week'
  })
  return rows
}
