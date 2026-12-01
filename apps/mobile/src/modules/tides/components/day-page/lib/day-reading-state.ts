import { type DayReading } from './reading-of'

export type DayReadingState =
  | { kind: 'support' }
  | { kind: 'reading'; reading: DayReading }
  | { kind: 'waiting' }
  | { kind: 'offline' }
  | { kind: 'off' }
  | { kind: 'none' }

type DayReadingStateArgs = {
  safety: boolean
  reading: DayReading | null
  pending: boolean
  reflectionsEnabled: boolean
  awaitingReading: boolean
}

export const dayReadingStateOf = ({
  safety,
  reading,
  pending,
  reflectionsEnabled,
  awaitingReading,
}: DayReadingStateArgs): DayReadingState => {
  if (safety) return { kind: 'support' }
  if (reading) return { kind: 'reading', reading }
  if (!reflectionsEnabled) return { kind: 'off' }
  if (pending) return { kind: 'offline' }
  if (awaitingReading) return { kind: 'waiting' }
  return { kind: 'none' }
}
