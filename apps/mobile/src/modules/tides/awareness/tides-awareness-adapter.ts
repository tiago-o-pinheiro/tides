import type { AwarenessEvent, ShiftWindows, SignalSpec } from '@tides/awareness-engine'

export const MOOD_WEIGHT_SIGNAL: SignalSpec = {
  key: 'mood.weight',
  eventKind: 'check-in',
  measure: 'moodWeight',
  scale: { kind: 'ordinal', min: 0, max: 4 },
  meaningfulDelta: 1,
}

export const TIDES_SIGNALS: readonly SignalSpec[] = [MOOD_WEIGHT_SIGNAL]

export const TIDES_SHIFT_WINDOWS: ShiftWindows = { recentDays: 14, baselineDays: 16 }

export type AwarenessEntry = {
  readonly id: string
  readonly capturedAt: string
  readonly moodSlot: number | null
}

export const toAwarenessEvents = (entries: readonly AwarenessEntry[]): AwarenessEvent[] =>
  entries.flatMap((entry) =>
    entry.moodSlot === null
      ? []
      : [{ id: entry.id, at: entry.capturedAt, kind: 'check-in', measures: { moodWeight: entry.moodSlot } }],
  )
