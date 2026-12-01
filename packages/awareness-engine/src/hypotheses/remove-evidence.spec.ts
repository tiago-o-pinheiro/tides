import { describe, expect, it } from 'vitest'
import { claim, record } from './fixtures'
import { removeEvidence } from './remove-evidence'

const wide = record({
  id: 'wide',
  key: 'shift:a:higher',
  subject: 'shift:a',
  evidence: [
    { id: 'event:1', weight: 0.3 },
    { id: 'event:2', weight: 0.2 },
    { id: 'event:3', weight: 0.4 },
    { id: 'event:4', weight: 0.1 },
  ],
})
const narrow = record({ id: 'narrow', key: 'shift:b:higher', subject: 'shift:b', evidence: [{ id: 'event:9', weight: 0.5 }] })
const bare = record({ id: 'bare', key: 'shift:c:higher', subject: 'shift:c', evidence: [{ id: 'event:7', weight: 0.5 }] })

describe('[removeEvidence]', () => {
  it('Given two of a record ids removed, should lower its evidence term by exactly their weights', () => {
    const { hypotheses } = removeEvidence({ hypotheses: [wide], evidenceIds: ['event:1', 'event:3'], claims: [] })
    expect(hypotheses[0]?.confidence.components.evidence).toBeCloseTo(wide.confidence.components.evidence - 0.7, 10)
    expect(hypotheses[0]?.evidence.map((item) => item.id)).toEqual(['event:2', 'event:4'])
  })

  it('Given all ids of a record removed, should drop it and report its id', () => {
    const result = removeEvidence({ hypotheses: [wide, narrow], evidenceIds: ['event:9'], claims: [] })
    expect(result.removedIds).toEqual(['narrow'])
    expect(result.hypotheses.map((h) => h.id)).toEqual(['wide'])
  })

  it('Given a record without matching ids, should return it unchanged', () => {
    const result = removeEvidence({ hypotheses: [bare, wide], evidenceIds: ['event:1'], claims: [] })
    expect(result.hypotheses.find((h) => h.id === 'bare')).toEqual(bare)
    expect(result.removedIds).toEqual([])
  })

  it('Given claims, should rescore with the claim fold', () => {
    const confirmed = record({ ...wide, recordedAt: '2026-10-01T00:00:00.000Z' })
    const { hypotheses } = removeEvidence({
      hypotheses: [confirmed],
      evidenceIds: ['event:1'],
      claims: [claim({ hypothesisKey: 'shift:a:higher' })],
    })
    expect(hypotheses[0]?.status).toBe('confirmed_by_user')
  })
})
