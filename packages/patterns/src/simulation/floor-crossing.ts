import type { PatternDay } from '../types'
import { TEST_MANIFEST } from '../manifest'
import { spearman, dayKeyToEpochDay } from '@tides/awareness-engine'
import type { NullUser } from './null-users'

export interface SpearmanObservation {
  templateId: string
  variable: string
  rows: number
  absRho: number
}

/**
 * The observed effect size each weather correlation template would report,
 * before any of the engine's downstream gates. Isolating this is what makes
 * the `FLOORS.rho` half of the 4b trade measurable on its own: the full
 * pipeline's replication gate is so strict that it swamps the floor's
 * contribution to the surfacing rate.
 */
export const observeSpearmanEffects = (user: NullUser): SpearmanObservation[] => {
  const byEpochDay = new Map<number, PatternDay>()
  for (const day of user.input.days) byEpochDay.set(dayKeyToEpochDay(day.localDayKey), day)

  const observations: SpearmanObservation[] = []
  for (const entry of TEST_MANIFEST) {
    if (entry.testKind !== 'spearman' || !entry.weather) continue
    if (entry.tier === 'premium' && user.input.tier !== 'full') continue

    const values: number[] = []
    const intensities: number[] = []
    for (const day of user.input.days) {
      const epochDay = dayKeyToEpochDay(day.localDayKey)
      const value = entry.extract(day, byEpochDay.get(epochDay - 1) ?? null, byEpochDay.get(epochDay + 1) ?? null)
      if (typeof value !== 'number' || !Number.isFinite(value)) continue
      values.push(value)
      intensities.push(day.intensity)
    }
    const rho = spearman(values, intensities)
    if (rho === null) continue
    observations.push({
      templateId: entry.templateId,
      variable: entry.variable,
      rows: values.length,
      absRho: Math.abs(rho),
    })
  }
  return observations
}

export interface CrossingRate {
  eligible: number
  crossed: number
}

export const crossingRate = (
  observations: SpearmanObservation[],
  minRows: number,
  floor: number,
): CrossingRate => {
  const eligible = observations.filter((observation) => observation.rows >= minRows)
  return { eligible: eligible.length, crossed: eligible.filter((o) => o.absRho >= floor).length }
}
