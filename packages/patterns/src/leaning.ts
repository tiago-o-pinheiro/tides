import { tertileArmGap, type TertileRow } from '@tides/awareness-engine'
import { assessWindow, GATES } from './gates'
import type { PatternDay, PatternDirection, PatternInput, PatternWeather } from './types'

/**
 * The leaning speaks a register below the engine, so it carries its own floor
 * and never reads `GATES.globalMinEntries`. Coverage is the one gate it shares:
 * a window too sparse in weather is too sparse for either register.
 *
 * `minMedianGap` is a full step on the 1–5 dial. It is the roadmap's one
 * open constant (§Open items 1) and the only knob that decides how often Tides
 * makes a weak claim — a lower value puts a hedged sentence in the chapter's
 * rotation nearly every week, in perpetuity.
 */
export const LEANING_GATES = {
  /**
   * Enforced by the dispatcher, before a window is ever assembled. It is not
   * re-checked here because it cannot bind here: five days per arm on a tertile
   * split already demands fifteen weather-bearing days, so any window this
   * floor would reject has been rejected by `minPerArm` first.
   */
  minEntries: 12,
  minPerArm: 5,
  weatherCoverageMin: GATES.weatherCoverageMin,
  minMedianGap: 1,
} as const

export interface LeaningFamily {
  templateId: string
  variable: string
  extract: (weather: PatternWeather) => number | null
}

/**
 * Four variables, not six. `apparentTemperatureC` is already warmth's fallback
 * inside `TEST_MANIFEST` rather than a sibling of it, so a separate leaf would
 * have no mature sentence to fall into; `pressureHpa` is quarantined in
 * `UNVETTED_COPY` and asserted absent from `PATTERN_COPY`, so a leaning on it
 * would claim at n≈12 what the engine refuses at n≈45.
 */
export const LEANING_FAMILIES: readonly LeaningFamily[] = [
  {
    templateId: 'leaning-warmth',
    variable: 'warmth',
    extract: (weather) => weather.temperatureC ?? weather.apparentTemperatureC,
  },
  {
    templateId: 'leaning-humidity',
    variable: 'humidity',
    extract: (weather) => weather.humidityPct,
  },
  {
    templateId: 'leaning-rain',
    variable: 'rain',
    extract: (weather) => weather.precipitationMm,
  },
  {
    templateId: 'leaning-cloud',
    variable: 'cloud',
    extract: (weather) => weather.cloudCoverPct,
  },
]

export interface LeaningVerdict {
  templateId: string
  variable: string
  direction: PatternDirection
  medianGap: number
  armSize: number
  rowCount: number
  entryCount: number
  coverage: number
}

const valuedRows = (days: readonly PatternDay[], family: LeaningFamily): TertileRow[] => {
  const rows: TertileRow[] = []
  for (const day of days) {
    if (day.weather === null) continue
    const value = family.extract(day.weather)
    if (value === null || !Number.isFinite(value)) continue
    rows.push({ value, outcome: day.intensity, key: day.localDayKey })
  }
  return rows
}

export const detectLeaning = (input: PatternInput): LeaningVerdict | null => {
  const { days, coverage, weatherSuppressed } = assessWindow(input.days)
  if (weatherSuppressed) return null

  let best: LeaningVerdict | null = null
  for (const family of LEANING_FAMILIES) {
    const leaning = tertileArmGap(valuedRows(days, family), LEANING_GATES)
    if (leaning === null) continue
    if (best !== null && Math.abs(leaning.medianGap) <= Math.abs(best.medianGap)) continue
    best = {
      templateId: family.templateId,
      variable: family.variable,
      direction: leaning.direction,
      medianGap: leaning.medianGap,
      armSize: leaning.armSize,
      rowCount: leaning.rowCount,
      entryCount: days.length,
      coverage,
    }
  }
  return best
}
