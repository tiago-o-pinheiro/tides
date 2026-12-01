import type { AwarenessEvent, SignalSpec } from '../types'

const DAY_MS = 86_400_000

const dayOf = (event: AwarenessEvent): string => event.localDay ?? event.at.slice(0, 10)

export const signalCoverage = (
  events: readonly AwarenessEvent[],
  signal: SignalSpec,
  asOfMs: number,
  spanDays: number,
): number => {
  const activeDays = new Set<string>()
  const coveredDays = new Set<string>()
  for (const event of events) {
    const atMs = Date.parse(event.at)
    if (!Number.isFinite(atMs)) continue
    const ageDays = (asOfMs - atMs) / DAY_MS
    if (!(ageDays >= 0 && ageDays < spanDays)) continue
    const day = dayOf(event)
    activeDays.add(day)
    if (event.kind !== signal.eventKind) continue
    const value = event.measures[signal.measure]
    if (value !== undefined && Number.isFinite(value)) coveredDays.add(day)
  }
  return activeDays.size === 0 ? 0 : coveredDays.size / activeDays.size
}
