export type FisherTail = 'greater' | 'less'

export interface FisherTable {
  readonly a: number
  readonly b: number
  readonly c: number
  readonly d: number
}

export const logFactorialTable = (size: number): Float64Array => {
  const table = new Float64Array(size + 1)
  for (let i = 2; i <= size; i++) table[i] = table[i - 1]! + Math.log(i)
  return table
}

export const fisherExactOneSided = (
  { a, b, c, d }: FisherTable,
  tail: FisherTail,
  logFactorials: Float64Array = logFactorialTable(a + b + c + d),
): number => {
  const drawn = a + b
  const successes = a + c
  const total = a + b + c + d
  const lf = (k: number): number => logFactorials[k]!
  const logDenominator = lf(total) - lf(drawn) - lf(total - drawn)
  const lowest = Math.max(0, drawn - (total - successes))
  const highest = Math.min(drawn, successes)
  const from = tail === 'greater' ? a : lowest
  const to = tail === 'greater' ? highest : a
  let p = 0
  for (let x = from; x <= to; x++) {
    p += Math.exp(
      lf(successes) - lf(x) - lf(successes - x) + lf(total - successes) - lf(drawn - x) - lf(total - successes - drawn + x) - logDenominator,
    )
  }
  return Math.min(1, p)
}
