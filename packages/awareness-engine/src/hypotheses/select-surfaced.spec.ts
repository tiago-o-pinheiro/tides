import { describe, expect, it } from 'vitest'
import type { ConfidenceLevel } from '../types'
import { claim, deepFreeze, isoDaysBefore, record } from './fixtures'
import { selectSurfaced, type SurfacingPolicy } from './select-surfaced'
import type { Hypothesis, HypothesisClaim } from './types'

const AS_OF = '2026-10-18T12:00:00.000Z'
const POLICY: SurfacingPolicy = { minLevel: 'moderate', minHeldDays: { shift: 14 } }

const make = (
  overrides: Partial<Hypothesis> & { level?: ConfidenceLevel; probability?: number } = {},
  claims: readonly HypothesisClaim[] = [],
): Hypothesis => {
  const { level = 'moderate', probability = 0.7, ...rest } = overrides
  const base = record(
    { recordedAt: isoDaysBefore(AS_OF, 20), id: `${rest.key ?? 'shift:mood.weight:higher'}@${rest.recordedAt ?? 'old'}`, ...rest },
    claims,
  )
  return { ...base, confidence: { ...base.confidence, level, probability } }
}

const select = (hypotheses: readonly Hypothesis[], asOf = AS_OF, policy = POLICY) =>
  selectSurfaced({ hypotheses, asOf, policy })

const keysOf = (items: readonly { hypothesis: Hypothesis }[]) => items.map((item) => item.hypothesis.key)

describe('[selectSurfaced]', () => {
  it('Given a shift held exactly 14 days, should show it as unverified', () => {
    const { shown } = select([make({ recordedAt: isoDaysBefore(AS_OF, 14) })])
    expect(shown.map((item) => item.state)).toEqual(['unverified'])
  })

  it('Given a shift held a millisecond under 14 days, should hold it back', () => {
    const recordedAt = new Date(Date.parse(isoDaysBefore(AS_OF, 14)) + 1).toISOString()
    expect(select([make({ recordedAt })]).shown).toEqual([])
  })

  it('Given a non-shift kind, should not apply the shift hold', () => {
    const fresh = make({ key: 'association:x:higher', kind: 'association', recordedAt: AS_OF })
    expect(keysOf(select([fresh]).shown)).toEqual(['association:x:higher'])
  })

  it('Given a level exactly at minLevel, should show it', () => {
    expect(select([make({ level: 'moderate' })]).shown).toHaveLength(1)
  })

  it('Given a strong level above minLevel, should show it', () => {
    expect(select([make({ level: 'strong' })]).shown).toHaveLength(1)
  })

  it('Given a level below minLevel, should hide an unverified record', () => {
    expect(select([make({ level: 'low' })]).shown).toEqual([])
  })

  it('Given a stricter minLevel of strong, should hide a moderate record', () => {
    expect(select([make({ level: 'moderate' })], AS_OF, { minLevel: 'strong', minHeldDays: {} }).shown).toEqual([])
  })

  it('Given a confirmed record at low level, should still show it as confirmed', () => {
    const confirmed = make({ level: 'low', recordedAt: isoDaysBefore(AS_OF, 2) }, [claim({ at: isoDaysBefore(AS_OF, 1) })])
    expect(confirmed.status).toBe('confirmed_by_user')
    const { shown } = select([{ ...confirmed, confidence: { ...confirmed.confidence, level: 'low' } }])
    expect(shown.map((item) => item.state)).toEqual(['confirmed'])
  })

  it('Given a confirmed record that is closed, should not show it', () => {
    const confirmed = make({ expiredAt: isoDaysBefore(AS_OF, 1) }, [claim({ at: isoDaysBefore(AS_OF, 3) })])
    expect(select([{ ...confirmed, status: 'confirmed_by_user' }]).shown).toEqual([])
  })

  it('Given an unverified record with expiredAt set, should not show it', () => {
    expect(select([make({ expiredAt: isoDaysBefore(AS_OF, 1) })]).shown).toEqual([])
  })

  it('Given a status of expired, should neither show nor set it aside', () => {
    const result = select([{ ...make(), status: 'expired' }])
    expect(result.shown).toEqual([])
    expect(result.setAside).toEqual([])
  })

  it('Given a rejected record, should set it aside with the set-aside state', () => {
    const rejected = make({}, [claim({ verdict: 'reject' })])
    const { shown, setAside } = select([rejected])
    expect(shown).toEqual([])
    expect(setAside.map((item) => item.state)).toEqual(['set-aside'])
  })

  it('Given a rejected record that also has expiredAt, should still set it aside', () => {
    const rejected = make({ expiredAt: isoDaysBefore(AS_OF, 1) }, [claim({ verdict: 'reject' })])
    expect(rejected.status).toBe('rejected_by_user')
    expect(select([rejected]).setAside).toHaveLength(1)
  })

  it('Given a rejected record that is still inside its hold, should set it aside regardless', () => {
    const rejected = make({ recordedAt: isoDaysBefore(AS_OF, 1), level: 'low' }, [claim({ verdict: 'reject', at: AS_OF })])
    expect(select([rejected]).setAside).toHaveLength(1)
  })

  it('Given two records for one key, should keep only the newest by recordedAt', () => {
    const older = make({ id: 'a', recordedAt: isoDaysBefore(AS_OF, 40), level: 'low' })
    const newer = make({ id: 'b', recordedAt: isoDaysBefore(AS_OF, 20), level: 'strong' })
    const { shown } = select([newer, older])
    expect(shown.map((item) => item.hypothesis.id)).toEqual(['b'])
  })

  it('Given a newer closed record and an older live one for a key, should show nothing', () => {
    const older = make({ id: 'a', recordedAt: isoDaysBefore(AS_OF, 40) })
    const newer = make({ id: 'b', recordedAt: isoDaysBefore(AS_OF, 20), expiredAt: isoDaysBefore(AS_OF, 1) })
    expect(select([older, newer]).shown).toEqual([])
  })

  it('Given two records with equal recordedAt, should break the tie by id descending', () => {
    const recordedAt = isoDaysBefore(AS_OF, 20)
    const a = make({ id: 'a', recordedAt })
    const b = make({ id: 'b', recordedAt })
    expect(select([a, b]).shown.map((item) => item.hypothesis.id)).toEqual(['b'])
    expect(select([b, a]).shown.map((item) => item.hypothesis.id)).toEqual(['b'])
  })

  it('Given two rejected records with unreadable recordedAt for one key, should still break the tie by id descending', () => {
    const rejected = [claim({ verdict: 'reject' })]
    const a = make({ id: 'a', recordedAt: 'garbage' }, rejected)
    const b = make({ id: 'b', recordedAt: 'garbage' }, rejected)
    expect(select([a, b]).setAside.map((item) => item.hypothesis.id)).toEqual(['b'])
    expect(select([b, a]).setAside.map((item) => item.hypothesis.id)).toEqual(['b'])
  })

  it('Given a rejected record with unreadable recordedAt beside a dated one for a key, should treat the dated one as newer', () => {
    const rejected = [claim({ verdict: 'reject' })]
    const dated = make({ id: 'dated', recordedAt: isoDaysBefore(AS_OF, 30) }, rejected)
    const undated = make({ id: 'zzz', recordedAt: 'garbage' }, rejected)
    expect(select([undated, dated]).setAside.map((item) => item.hypothesis.id)).toEqual(['dated'])
    expect(select([dated, undated]).setAside.map((item) => item.hypothesis.id)).toEqual(['dated'])
  })

  it('Given several records, should order shown by probability descending then key ascending', () => {
    const low = make({ key: 'shift:a:higher', probability: 0.65 })
    const high = make({ key: 'shift:z:higher', probability: 0.9 })
    const tieB = make({ key: 'shift:b:higher', probability: 0.7 })
    const tieA = make({ key: 'shift:c:higher', probability: 0.7 })
    expect(keysOf(select([low, high, tieB, tieA]).shown)).toEqual([
      'shift:z:higher',
      'shift:b:higher',
      'shift:c:higher',
      'shift:a:higher',
    ])
  })

  it('Given several set-aside records, should order them by recordedAt descending then key', () => {
    const reject = (key: string, days: number) =>
      make({ key, recordedAt: isoDaysBefore(AS_OF, days) }, [claim({ hypothesisKey: key, verdict: 'reject' })])
    const result = select([reject('shift:b:higher', 30), reject('shift:a:higher', 30), reject('shift:c:higher', 10)])
    expect(keysOf(result.setAside)).toEqual(['shift:c:higher', 'shift:a:higher', 'shift:b:higher'])
  })

  it('Given an invalid asOf, should return empty lists', () => {
    const rejected = make({ key: 'shift:r:higher' }, [claim({ hypothesisKey: 'shift:r:higher', verdict: 'reject' })])
    const open = make({ key: 'association:x:higher', kind: 'association' })
    expect(select([open, rejected], 'not-a-date')).toEqual({ shown: [], setAside: [] })
    expect(select([open, rejected]).shown).toHaveLength(1)
  })

  it('Given frozen input, should not mutate it and should be deterministic', () => {
    const input = deepFreeze([make({ key: 'shift:a:higher' }), make({ key: 'shift:b:higher' })])
    expect(select(input)).toEqual(select(input))
  })

  it('Given two records of one key with identical id and time, should keep the first', () => {
    const first = make({ key: 'shift:a:higher', id: 'same', recordedAt: isoDaysBefore(AS_OF, 20) }, [])
    const second = { ...first, confidence: { ...first.confidence, probability: 0.9 } }
    expect(select([first, second]).shown.map((item) => item.hypothesis.confidence.probability)).toEqual([0.7])
  })
})
