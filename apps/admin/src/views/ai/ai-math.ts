import type { Models } from '@tides/models'
import { formatDay, medianOf, sharePct } from '../../core/format'
import { dayKeysBetween, dayKeysEndingOn, shiftDay } from '../../core/series'
import type { LinePoint } from '../../ui/line-series'
import type { StackRow } from '../../ui/stacked-bar'
import { familiesIn, familyOf, type FamilyKey } from './ai-families'

type Usage = Models.AdminAiUsage
type UsageRow = Models.AdminAiUsageRow

export const USUAL_FALLBACK_DAYS = 14

export const isCounted = (usage: Usage, day: string): boolean => {
  const start = usage.projection.usageHistoryStartsOn
  return start !== null && day >= start
}

export const hasCountedDays = (usage: Usage): boolean => isCounted(usage, usage.window.endDay)

export const countedSinceText = (usage: Usage, now: Date): string | null => {
  const start = usage.projection.usageHistoryStartsOn
  if (start === null || start <= usage.window.startDay) return null
  return `Counted since ${formatDay(start, now)}.`
}

const windowDays = (usage: Usage): string[] => dayKeysBetween(usage.window.startDay, usage.window.endDay)

const addTo = (values: Record<string, number>, key: string, amount: number) => {
  values[key] = (values[key] ?? 0) + amount
}

const rowsByDay = (
  rows: readonly UsageRow[],
  keyOf: (row: UsageRow) => string,
  amountOf: (row: UsageRow) => number | null,
): Map<string, Record<string, number>> => {
  const byDay = new Map<string, Record<string, number>>()
  for (const row of rows) {
    const amount = amountOf(row)
    if (amount === null) continue
    const values = byDay.get(row.day) ?? {}
    addTo(values, keyOf(row), amount)
    byDay.set(row.day, values)
  }
  return byDay
}

const dailyRows = (usage: Usage, now: Date, byDay: Map<string, Record<string, number>>): StackRow[] =>
  windowDays(usage).map((day) => ({
    key: day,
    label: formatDay(day, now),
    values: isCounted(usage, day) ? (byDay.get(day) ?? {}) : {},
  }))

export const callRows = (usage: Usage, now: Date): StackRow[] =>
  dailyRows(usage, now, rowsByDay(usage.days, familyOf, (row) => row.calls))

export const spendRows = (usage: Usage, now: Date): StackRow[] =>
  dailyRows(usage, now, rowsByDay(usage.days, (row) => row.model, (row) => row.spendUsd))

export const familyTotals = (usage: Usage): Readonly<Record<string, number>> => {
  const totals: Record<string, number> = {}
  for (const family of familiesIn(usage.days)) totals[family.key] = 0
  for (const row of usage.days) addTo(totals, familyOf(row), row.calls)
  return totals
}

export const callsOn = (usage: Usage, day: string): number =>
  usage.days.filter((row) => row.day === day).reduce((sum, row) => sum + row.calls, 0)

export const pricedSpend = (rows: readonly UsageRow[]): number =>
  rows.reduce((sum, row) => sum + (row.spendUsd ?? 0), 0)

export const unpricedModelsIn = (rows: readonly UsageRow[]): string[] =>
  [...new Set(rows.filter((row) => row.spendUsd === null).map((row) => row.model))].sort()

export const pricedModels = (usage: Usage): string[] =>
  usage.byModel.filter((model) => model.spendUsd !== null).map((model) => model.model)

interface FallbackDay {
  canned: number
  total: number
}

const fallbackByDay = (usage: Usage): Map<string, FallbackDay> => {
  const byDay = new Map<string, FallbackDay>()
  for (const row of usage.fallback) {
    const day = byDay.get(row.day) ?? { canned: 0, total: 0 }
    byDay.set(row.day, { canned: day.canned + row.canned, total: day.total + row.total })
  }
  return byDay
}

export const fallbackTotals = (usage: Usage): FallbackDay =>
  [...fallbackByDay(usage).values()].reduce(
    (sum, day) => ({ canned: sum.canned + day.canned, total: sum.total + day.total }),
    { canned: 0, total: 0 },
  )

export type FallbackPoint = LinePoint & FallbackDay

export const fallbackPoints = (usage: Usage, now: Date, markToday: boolean): FallbackPoint[] => {
  const byDay = fallbackByDay(usage)
  return windowDays(usage).map((day) => {
    const { canned, total } = byDay.get(day) ?? { canned: 0, total: 0 }
    return {
      key: day,
      label: formatDay(day, now),
      values: { share: sharePct(canned, total) },
      canned,
      total,
      marked: markToday && day === usage.window.endDay,
    }
  })
}

export const usualFallbackShare = (usage: Usage): number | null => {
  const byDay = fallbackByDay(usage)
  const shares = dayKeysEndingOn(shiftDay(usage.window.endDay, -1), USUAL_FALLBACK_DAYS).flatMap((day) => {
    const share = sharePct(byDay.get(day)?.canned ?? 0, byDay.get(day)?.total ?? 0)
    return share === null ? [] : [share]
  })
  return medianOf(shares)
}

export const typicalFallbackTotal = (usage: Usage): number =>
  medianOf([...fallbackByDay(usage).values()].map((day) => day.total)) ?? 0

const monthStartOf = (day: string): string => `${day.slice(0, 7)}-01`

export const monthToDate = (usage: Usage) => {
  const startDay = monthStartOf(usage.window.endDay)
  const rows = usage.days.filter((row) => row.day >= startDay)
  return {
    startDay,
    endDay: usage.window.endDay,
    spend: pricedSpend(rows),
    unpriced: unpricedModelsIn(rows),
  }
}

const monthNameOf = (day: string): string =>
  new Date(`${day}T00:00:00.000Z`).toLocaleString('en-GB', { month: 'long', timeZone: 'UTC' })

export const monthSpanText = (startDay: string, endDay: string): string => {
  const first = Number(startDay.slice(8))
  const last = Number(endDay.slice(8))
  return first === last ? `${last} ${monthNameOf(endDay)}` : `${first} to ${last} ${monthNameOf(endDay)}`
}

export interface ProjectionRow {
  key: FamilyKey | 'all'
  label: string
  perPerson: number | null
  atScale: number | null
  unpriced: boolean
}

const projectionRow = (
  usage: Usage,
  key: ProjectionRow['key'],
  label: string,
  rows: readonly UsageRow[],
): ProjectionRow => {
  const { checkInMau, users } = usage.projection
  const perPerson = checkInMau === 0 ? null : pricedSpend(rows) / checkInMau
  return {
    key,
    label,
    perPerson,
    atScale: perPerson === null ? null : perPerson * users,
    unpriced: rows.some((row) => row.spendUsd === null),
  }
}

export const projectionRows = (usage: Usage): ProjectionRow[] => [
  ...familiesIn(usage.days)
    .map((family) => ({ family, rows: usage.days.filter((row) => familyOf(row) === family.key) }))
    .filter(({ rows }) => rows.length > 0)
    .map(({ family, rows }) => projectionRow(usage, family.key, family.label, rows)),
  projectionRow(usage, 'all', 'All surfaces', usage.days),
]
