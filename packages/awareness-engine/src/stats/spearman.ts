import { averageRanks, pearson } from './ranks'

export const SPEARMAN_MIN_N = 3

export const spearman = (x: number[], y: number[]): number | null => {
  const n = x.length
  if (y.length !== n) return null
  if (n < SPEARMAN_MIN_N) return null
  return pearson(averageRanks(x), averageRanks(y))
}
