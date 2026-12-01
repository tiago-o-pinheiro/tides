import { describe, expect, it } from 'vitest'
import { crossingRate, observeSpearmanEffects, type SpearmanObservation } from './floor-crossing'
import { buildNullUser, ENTRY_BANDS } from './null-users'

describe('[observeSpearmanEffects]', () => {
  const freeUser = buildNullUser({
    id: 'crossing-free',
    band: ENTRY_BANDS[4]!,
    cityIndex: 1,
    windowStartIndex: 110,
    tier: 'free',
    nullMethod: 'circular-shift',
  })
  const fullUser = buildNullUser({
    id: 'crossing-full',
    band: ENTRY_BANDS[4]!,
    cityIndex: 1,
    windowStartIndex: 110,
    tier: 'full',
    nullMethod: 'circular-shift',
  })

  it('Given a free-tier user, should observe only the core weather correlation templates', () => {
    const templates = observeSpearmanEffects(freeUser).map((observation) => observation.templateId)
    expect(templates).toContain('pattern-warmth')
    expect(templates).not.toContain('pattern-pressure-fall')
    expect(templates).not.toContain('pattern-rain-lead')
  })

  it('Given a full-tier user, should also observe the premium lag and lead templates', () => {
    const templates = observeSpearmanEffects(fullUser).map((observation) => observation.templateId)
    expect(templates).toContain('pattern-pressure-fall')
    expect(templates).toContain('pattern-rain-lead')
  })

  it('Given a null user, should report row counts no larger than the entry count', () => {
    for (const observation of observeSpearmanEffects(fullUser)) {
      expect(observation.rows).toBeLessThanOrEqual(fullUser.entryCount)
      expect(observation.absRho).toBeGreaterThanOrEqual(0)
      expect(observation.absRho).toBeLessThanOrEqual(1)
    }
  })
})

describe('[crossingRate]', () => {
  const observations: SpearmanObservation[] = [
    { templateId: 't', variable: 'v', rows: 20, absRho: 0.9 },
    { templateId: 't', variable: 'v', rows: 35, absRho: 0.45 },
    { templateId: 't', variable: 'v', rows: 50, absRho: 0.35 },
    { templateId: 't', variable: 'v', rows: 50, absRho: 0.1 },
  ]

  it('Given a row minimum, should exclude series the engine would never test', () => {
    expect(crossingRate(observations, 30, 0.4)).toEqual({ eligible: 3, crossed: 1 })
  })

  it('Given a higher floor on the same eligible set, should never count more crossings', () => {
    expect(crossingRate(observations, 45, 0.3).crossed).toBe(1)
    expect(crossingRate(observations, 45, 0.4).crossed).toBe(0)
  })
})
