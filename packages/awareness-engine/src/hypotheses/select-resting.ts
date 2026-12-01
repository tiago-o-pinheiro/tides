import { dayKeyToEpochDay, epochDayToDayKey } from '../local-day'

export type CadencePolicy = {
  readonly echoesCard: { readonly showsBeforeRest: number; readonly restDays: number }
}

export type OpportunityShow = {
  readonly key: string
  readonly type: 'echoes_card'
  readonly localDay: string
}

const epochDayOf = (dayKey: string): number => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) return Number.NaN
  const epochDay = dayKeyToEpochDay(dayKey)
  return epochDayToDayKey(epochDay) === dayKey ? epochDay : Number.NaN
}

const showDaysByKey = (history: readonly OpportunityShow[], type: OpportunityShow['type']): Map<string, number[]> => {
  const byKey = new Map<string, Set<number>>()
  for (const show of history) {
    if (show.type !== type) continue
    const epochDay = epochDayOf(show.localDay)
    if (Number.isNaN(epochDay)) continue
    const days = byKey.get(show.key) ?? new Set<number>()
    days.add(epochDay)
    byKey.set(show.key, days)
  }
  return new Map([...byKey].map(([key, days]) => [key, [...days].sort((a, b) => a - b)]))
}

const isInsideEchoesRest = (
  days: readonly number[],
  asOf: number,
  policy: CadencePolicy['echoesCard'],
): boolean => {
  let shown = 0
  for (const day of days) {
    shown += 1
    if (shown < policy.showsBeforeRest) continue
    shown = 0
    if (asOf > day && asOf <= day + policy.restDays) return true
  }
  return false
}

export const selectResting = (input: {
  readonly history: readonly OpportunityShow[]
  readonly asOfDay: string
  readonly policy: CadencePolicy
  readonly type: OpportunityShow['type']
}): ReadonlySet<string> => {
  const asOf = epochDayOf(input.asOfDay)
  const resting = new Set<string>()
  for (const [key, days] of showDaysByKey(input.history, input.type)) {
    const isResting = isInsideEchoesRest(days, asOf, input.policy.echoesCard)
    if (isResting) resting.add(key)
  }
  return resting
}
