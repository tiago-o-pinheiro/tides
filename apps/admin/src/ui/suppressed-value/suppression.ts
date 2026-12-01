import type { Models } from '@tides/models'

export const SUPPRESSION_MIN_PEOPLE = 5

type SuppressibleCount = Models.AdminSuppressibleCount

export type SuppressedVariant = 'stat' | 'bar' | 'row' | 'split'

export const SUPPRESSED_COPY: Record<SuppressedVariant, { text: string; note: string | null }> = {
  stat: {
    text: `Fewer than ${SUPPRESSION_MIN_PEOPLE}`,
    note: `Shown from ${SUPPRESSION_MIN_PEOPLE} people`,
  },
  bar: { text: 'Hidden', note: `Fewer than ${SUPPRESSION_MIN_PEOPLE} people` },
  row: { text: `Hidden, fewer than ${SUPPRESSION_MIN_PEOPLE} people`, note: null },
  split: {
    text: 'Split hidden.',
    note: `One part comes from fewer than ${SUPPRESSION_MIN_PEOPLE} people.`,
  },
}

export const shownCount = (value: SuppressibleCount): number | null =>
  value.suppressed ? null : value.count

export interface SplitPart {
  key: string
  value: SuppressibleCount
}

export type SplitReading =
  | { visible: true; parts: ReadonlyArray<{ key: string; count: number }>; total: number }
  | { visible: false }

export const readSplit = (parts: readonly SplitPart[]): SplitReading => {
  const counts: Array<{ key: string; count: number }> = []
  for (const part of parts) {
    if (part.value.suppressed) return { visible: false }
    counts.push({ key: part.key, count: part.value.count })
  }
  return { visible: true, parts: counts, total: counts.reduce((sum, part) => sum + part.count, 0) }
}

export const sumShown = (
  values: readonly SuppressibleCount[],
): { total: number; hiddenCount: number } =>
  values.reduce(
    (totals, value) =>
      value.suppressed
        ? { ...totals, hiddenCount: totals.hiddenCount + 1 }
        : { ...totals, total: totals.total + value.count },
    { total: 0, hiddenCount: 0 },
  )

export const hiddenBucketsNote = (
  hiddenCount: number,
  unit: { one: string; other: string },
): string | null => {
  if (hiddenCount <= 0) return null
  if (hiddenCount === 1) return `The hatched ${unit.one} is hidden and left out of the total.`
  return `The ${hiddenCount} hatched ${unit.other} are hidden and left out of the total.`
}
