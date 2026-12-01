import type { AwarenessEvent, SignalSpec } from '../types'

export type SignalPoint = { readonly id: string; readonly atMs: number; readonly ageDays: number; readonly value: number }

const DAY_MS = 86_400_000

export const selectSignalPoints = (
  events: readonly AwarenessEvent[],
  signal: SignalSpec,
  asOfMs: number,
  spanDays: number,
): readonly SignalPoint[] => {
  const candidates: SignalPoint[] = []
  for (const event of events) {
    if (event.kind !== signal.eventKind) continue
    const atMs = Date.parse(event.at)
    if (!Number.isFinite(atMs)) continue
    const ageDays = (asOfMs - atMs) / DAY_MS
    if (!(ageDays >= 0 && ageDays < spanDays)) continue
    const value = event.measures[signal.measure]
    if (value === undefined || !Number.isFinite(value)) continue
    if (value < signal.scale.min || value > signal.scale.max) continue
    if (signal.scale.kind === 'ordinal' && !Number.isInteger(value)) continue
    candidates.push({ id: event.id, atMs, ageDays, value })
  }
  const sorted = [...candidates].sort((a, b) => a.atMs - b.atMs || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  const seen = new Set<string>()
  const unique: SignalPoint[] = []
  for (const point of sorted) {
    if (seen.has(point.id)) continue
    seen.add(point.id)
    unique.push(point)
  }
  return unique
}
