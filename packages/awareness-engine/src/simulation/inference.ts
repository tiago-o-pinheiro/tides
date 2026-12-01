import { createSeededRng } from '../stats/seeded-rng'

const NORMAL_Z_95 = 1.959964

export interface Interval {
  low: number
  high: number
}

export const wilsonInterval = (successes: number, trials: number): Interval => {
  if (trials === 0) return { low: 0, high: 0 }
  const proportion = successes / trials
  const denominator = 1 + (NORMAL_Z_95 * NORMAL_Z_95) / trials
  const centre = proportion + (NORMAL_Z_95 * NORMAL_Z_95) / (2 * trials)
  const spread =
    NORMAL_Z_95 *
    Math.sqrt((proportion * (1 - proportion)) / trials + (NORMAL_Z_95 * NORMAL_Z_95) / (4 * trials * trials))
  return { low: Math.max(0, (centre - spread) / denominator), high: Math.min(1, (centre + spread) / denominator) }
}

const logGamma = (x: number): number => {
  const coefficients = [
    76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2,
    -0.5395239384953e-5,
  ]
  let y = x
  const tmp = x + 5.5 - (x + 0.5) * Math.log(x + 5.5)
  let series = 1.000000000190015
  for (const coefficient of coefficients) series += coefficient / (y += 1)
  return -tmp + Math.log((2.5066282746310005 * series) / x)
}

const logBinomialCoefficient = (n: number, k: number): number =>
  logGamma(n + 1) - logGamma(k + 1) - logGamma(n - k + 1)

/**
 * Exact two-sided McNemar p-value: the probability, if the two gate sets were
 * equally likely to be the one that surfaces, of seeing a split of the
 * discordant users at least this lopsided.
 */
export const mcnemarExactP = (onlyFirst: number, onlySecond: number): number => {
  const discordant = onlyFirst + onlySecond
  if (discordant === 0) return 1
  const smaller = Math.min(onlyFirst, onlySecond)
  let tail = 0
  for (let i = 0; i <= smaller; i += 1) {
    tail += Math.exp(logBinomialCoefficient(discordant, i) + discordant * Math.log(0.5))
  }
  return Math.min(1, 2 * tail)
}

export interface PairedOutcome {
  clusterId: string
  baseline: boolean
  proposed: boolean
}

export interface ClusterBootstrapResult {
  difference: number
  interval: Interval
}

/**
 * Users built on the same real weather window are not independent draws, so
 * the interval on the difference is taken by resampling whole weather windows
 * rather than individual users.
 */
export const clusterBootstrapDifference = (
  outcomes: PairedOutcome[],
  resamples: number,
  seed: string,
): ClusterBootstrapResult => {
  const byCluster = new Map<string, PairedOutcome[]>()
  for (const outcome of outcomes) {
    const bucket = byCluster.get(outcome.clusterId)
    if (bucket) bucket.push(outcome)
    else byCluster.set(outcome.clusterId, [outcome])
  }
  const clusters = [...byCluster.values()]
  const rateDifference = (rows: PairedOutcome[]): number => {
    if (rows.length === 0) return 0
    const baseline = rows.filter((row) => row.baseline).length / rows.length
    const proposed = rows.filter((row) => row.proposed).length / rows.length
    return proposed - baseline
  }

  const rng = createSeededRng(seed)
  const differences: number[] = []
  for (let draw = 0; draw < resamples; draw += 1) {
    const rows: PairedOutcome[] = []
    for (let i = 0; i < clusters.length; i += 1) rows.push(...clusters[rng.nextInt(clusters.length)]!)
    differences.push(rateDifference(rows))
  }
  differences.sort((a, b) => a - b)
  const at = (quantile: number): number =>
    differences[Math.min(differences.length - 1, Math.max(0, Math.round(quantile * (differences.length - 1))))]!

  return { difference: rateDifference(outcomes), interval: { low: at(0.025), high: at(0.975) } }
}
