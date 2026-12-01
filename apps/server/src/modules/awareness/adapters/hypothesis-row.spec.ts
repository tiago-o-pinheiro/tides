import type { Hypothesis, HypothesisClaim } from '@tides/awareness-engine'
import { describe, expect, it } from 'vitest'
import {
  fromClaimRow,
  fromHypothesisRow,
  toClaimRow,
  toHypothesisRow,
  type HypothesisRow,
} from './hypothesis-row'

const base: Hypothesis = {
  id: 'shift:mood.weight:higher@2026-10-10T08:00:00.000Z',
  key: 'shift:mood.weight:higher',
  subject: 'shift:mood.weight',
  kind: 'shift',
  statementKey: 'hypothesis.shift.higher',
  params: { signal: 'mood.weight' },
  basedOn: ['a', 'b'],
  evidence: [
    { id: 'day:2026-10-01', weight: 0.25 },
    { id: 'event:entry-1', weight: 0.5 },
  ],
  confidence: {
    basis: 'log-odds',
    logit: 0.5861,
    probability: 0.6425,
    level: 'moderate',
    components: { prior: -0.8473, evidence: 0.75, user: 0, conflict: 0, age: 0 },
  },
  support: 0.8,
  supportDay: '2026-10-10',
  unseenActiveDays: 0,
  contradictions: 0,
  validFrom: '2026-10-01T00:00:00.000Z',
  invalidAt: null,
  recordedAt: '2026-10-10T08:00:00.000Z',
  expiredAt: null,
  lastSeenAt: '2026-10-10T08:00:00.000Z',
  status: 'unverified',
}

const labelShift: Hypothesis = {
  ...base,
  id: 'label-shift:mood.weight:work:more@2026-10-11T08:00:00.000Z',
  key: 'label-shift:mood.weight:work:more',
  subject: 'label-shift:mood.weight:work',
  kind: 'label-shift',
  statementKey: 'hypothesis.label-shift.more',
  params: { signal: 'mood.weight', label: 'work' },
}

const association: Hypothesis = {
  ...base,
  id: 'association:weather-mood:positive:rain@2026-10-12T08:00:00.000Z',
  key: 'association:weather-mood:positive:rain',
  subject: 'association:weather-mood',
  kind: 'association',
  statementKey: 'hypothesis.association.rank.positive',
  params: { test: 'weather-mood', detail: 'rain', focusLabel: 'work' },
  invalidAt: '2026-10-20T00:00:00.000Z',
  expiredAt: '2026-10-21T08:00:00.000Z',
  status: 'expired',
}

const roundTrip = (hypothesis: Hypothesis): Hypothesis | null => {
  const { userId: _owner, ...written } = toHypothesisRow('user-1', hypothesis)
  return fromHypothesisRow({
    ...written,
    evidence: hypothesis.evidence.map((entry) => ({ evidenceId: entry.id, weight: entry.weight })),
  })
}

const storedRow = (overrides: Partial<HypothesisRow> = {}): HypothesisRow => {
  const { userId: _owner, ...written } = toHypothesisRow('user-1', base)
  return { ...written, evidence: [], ...overrides }
}

describe('[hypothesis-row] round trip', () => {
  it.each([
    ['a shift', base],
    ['a label-shift', labelShift],
    ['an association with invalidAt and expiredAt', association],
  ])('Given %s, should read back deep-equal to what was written', (_name, hypothesis) => {
    expect(roundTrip(hypothesis)).toEqual(hypothesis)
  })

  it('Given evidence rows in any order, should return them sorted by id', () => {
    const read = fromHypothesisRow(
      storedRow({
        evidence: [
          { evidenceId: 'event:b', weight: 1 },
          { evidenceId: 'day:a', weight: 2 },
        ],
      }),
    )
    expect(read?.evidence.map((entry) => entry.id)).toEqual(['day:a', 'event:b'])
  })

  it('Given a write, should carry the owner and the record id', () => {
    const written = toHypothesisRow('user-1', base)
    expect(written.userId).toBe('user-1')
    expect(written.recordId).toBe(base.id)
  })
})

describe('[hypothesis-row] defensive reads', () => {
  it('Given a malformed params, should read {}', () => {
    expect(fromHypothesisRow(storedRow({ params: 'nope' }))?.params).toEqual({})
    expect(fromHypothesisRow(storedRow({ params: ['x'] }))?.params).toEqual({})
  })

  it('Given params with non-string values, should keep only the strings', () => {
    expect(fromHypothesisRow(storedRow({ params: { a: 'x', b: 2, c: null } }))?.params).toEqual({ a: 'x' })
  })

  it('Given a malformed basedOn, should read []', () => {
    expect(fromHypothesisRow(storedRow({ basedOn: { a: 1 } }))?.basedOn).toEqual([])
  })

  it('Given a basedOn with non-string entries, should keep only the strings', () => {
    expect(fromHypothesisRow(storedRow({ basedOn: ['a', 3, null] }))?.basedOn).toEqual(['a'])
  })

  it('Given an unknown kind, should be unreadable', () => {
    expect(fromHypothesisRow(storedRow({ kind: 'horoscope' }))).toBeNull()
  })

  it('Given an unknown status, should be unreadable', () => {
    expect(fromHypothesisRow(storedRow({ status: 'pending' }))).toBeNull()
  })

  it.each([
    ['null', null],
    ['a string', 'x'],
    ['another basis', { ...base.confidence, basis: 'heuristic' }],
    ['a missing component', { ...base.confidence, components: { prior: 1 } }],
    ['an unknown level', { ...base.confidence, level: 'huge' }],
    ['a non-finite logit', { ...base.confidence, logit: 'high' }],
  ])('Given a malformed confidence (%s), should be unreadable', (_name, confidence) => {
    expect(fromHypothesisRow(storedRow({ confidence }))).toBeNull()
  })
})

describe('[claim-row]', () => {
  const claim: HypothesisClaim = {
    id: 'claim-1',
    hypothesisKey: base.key,
    verdict: 'confirm',
    at: '2026-10-11T09:00:00.000Z',
    actor: 'user',
  }

  it('Given a claim, should round trip deep-equal', () => {
    const { userId: _owner, ...row } = toClaimRow('user-1', claim)
    expect(fromClaimRow(row)).toEqual(claim)
  })

  it('Given a write, should carry the owner', () => {
    expect(toClaimRow('user-1', claim).userId).toBe('user-1')
  })

  it('Given an unknown verdict, should be unreadable', () => {
    const { userId: _owner, ...row } = toClaimRow('user-1', claim)
    expect(fromClaimRow({ ...row, verdict: 'maybe' })).toBeNull()
  })

  it('Given an unknown actor, should be unreadable', () => {
    const { userId: _owner, ...row } = toClaimRow('user-1', claim)
    expect(fromClaimRow({ ...row, actor: 'system' })).toBeNull()
  })
})
