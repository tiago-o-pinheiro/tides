import { median } from '../stats/median'

export interface TertileRow {
  readonly value: number
  readonly outcome: number
  readonly key: string
}

export interface TertileArmGapGates {
  readonly minPerArm: number
  readonly minMedianGap: number
}

export interface TertileArmGap {
  readonly direction: 'higher' | 'lower'
  readonly medianGap: number
  readonly armSize: number
  readonly rowCount: number
}

export const tertileArmGap = (
  rawRows: readonly TertileRow[],
  gates: TertileArmGapGates,
): TertileArmGap | null => {
  const rows = [...rawRows].sort((a, b) => (a.value === b.value ? (a.key < b.key ? -1 : 1) : a.value - b.value))
  const armSize = Math.floor(rows.length / 3)
  if (armSize < gates.minPerArm) return null

  const bottom = rows.slice(0, armSize)
  const top = rows.slice(rows.length - armSize)

  // A tertile split with a tie straddling the boundary has no top and no
  // bottom: two thirds of a window can share one value, so the "highest" arm
  // is as low as the lowest one.
  if (bottom[bottom.length - 1]!.value >= top[0]!.value) return null

  const gap = median(top.map((row) => row.outcome)) - median(bottom.map((row) => row.outcome))
  if (Math.abs(gap) < gates.minMedianGap) return null

  return { direction: gap > 0 ? 'higher' : 'lower', medianGap: gap, armSize, rowCount: rows.length }
}
