import type { AwarenessEvent, LabelSignalSpec } from '../types'

export type LabelledEvent = {
  readonly id: string
  readonly at: string
  readonly atMs: number
  readonly ageDays: number
  readonly labels: ReadonlySet<string>
}

const DAY_MS = 86_400_000

export const selectLabelledEvents = (
  events: readonly AwarenessEvent[],
  signal: LabelSignalSpec,
  asOfMs: number,
  spanDays: number,
): readonly LabelledEvent[] => {
  const candidates: LabelledEvent[] = []
  for (const event of events) {
    if (event.kind !== signal.eventKind) continue
    const family = event.labels?.[signal.labelField]
    if (family === undefined) continue
    const atMs = Date.parse(event.at)
    if (!Number.isFinite(atMs)) continue
    const ageDays = (asOfMs - atMs) / DAY_MS
    if (!(ageDays >= 0 && ageDays < spanDays)) continue
    candidates.push({ id: event.id, at: event.at, atMs, ageDays, labels: new Set(family) })
  }
  const sorted = [...candidates].sort((a, b) => a.atMs - b.atMs || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  const seen = new Set<string>()
  const unique: LabelledEvent[] = []
  for (const event of sorted) {
    if (seen.has(event.id)) continue
    seen.add(event.id)
    unique.push(event)
  }
  return unique
}
