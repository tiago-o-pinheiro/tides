import { type AffectEntryRow } from './affect-map.types'

const byCapturedAtThenId = (a: AffectEntryRow, b: AffectEntryRow): number => {
  const left = Date.parse(a.capturedAt)
  const right = Date.parse(b.capturedAt)
  if (Number.isNaN(left) || Number.isNaN(right) || left === right) {
    if (a.id === b.id) return 0
    return a.id < b.id ? -1 : 1
  }
  return left - right
}

export const sortChronologically = (rows: readonly AffectEntryRow[]): AffectEntryRow[] =>
  [...rows].sort(byCapturedAtThenId)
