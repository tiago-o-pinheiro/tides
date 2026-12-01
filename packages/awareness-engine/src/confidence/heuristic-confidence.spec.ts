import { describe, expect, it } from 'vitest'
import { heuristicConfidence, meetsLevel } from './heuristic-confidence'

const high = { sampleAdequacy: 1, effect: 1, consistency: 1, recency: 1 }

describe('[heuristicConfidence]', () => {
  it('Given all components at one and a replicated nEff of 8, should be strong', () => {
    const result = heuristicConfidence(high, { nEff: 8, replicated: true })
    expect(result.level).toBe('strong')
    expect(result.strength).toBe(1)
    expect(result.basis).toBe('heuristic')
  })

  it('Given high strength with nEff 3, should stay low', () => {
    expect(heuristicConfidence(high, { nEff: 3, replicated: true }).level).toBe('low')
  })

  it('Given high strength that is not replicated, should cap at moderate', () => {
    expect(heuristicConfidence(high, { nEff: 8, replicated: false }).level).toBe('moderate')
  })

  it('Given a component at zero or below, should give zero strength', () => {
    expect(heuristicConfidence({ ...high, effect: 0 }, { nEff: 8, replicated: true }).strength).toBe(0)
    expect(heuristicConfidence({ ...high, recency: -1 }, { nEff: 8, replicated: true }).level).toBe('low')
  })

  it('Given components above one, should clamp strength into [0, 1]', () => {
    const result = heuristicConfidence({ sampleAdequacy: 5, effect: 5, consistency: 5, recency: 5 }, { nEff: 8, replicated: true })
    expect(result.strength).toBe(1)
  })

  it('Given the input components, should not alias them', () => {
    const components = { ...high }
    expect(heuristicConfidence(components, { nEff: 8, replicated: true }).components).not.toBe(components)
  })
})

describe('[meetsLevel]', () => {
  it('Given the ordering low < moderate < strong, should compare accordingly', () => {
    const moderate = heuristicConfidence(high, { nEff: 8, replicated: false })
    expect(meetsLevel(moderate, 'low')).toBe(true)
    expect(meetsLevel(moderate, 'moderate')).toBe(true)
    expect(meetsLevel(moderate, 'strong')).toBe(false)
  })
})
