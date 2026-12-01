import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  AS_OF,
  AS_OF_DAY,
  MS_PER_DAY,
  addDays,
  associationObservation,
  claim,
  deepFreeze,
  deriveInput,
  entryIds,
  isoDaysBefore,
  labelShiftObservation,
  record,
  shiftObservation,
} from './fixtures'
import { deriveHypotheses } from './derive-hypotheses'
import type { Hypothesis } from './types'

const PRIOR = Math.log(0.3 / 0.7)
const STRONG_WEIGHT = 0.8 * Math.log(6)
const m = Math.pow(0.5, 1 / 13)
const derive = (overrides: Parameters<typeof deriveInput>[0] = {}) => deriveHypotheses(deriveInput(overrides)).hypotheses
const KEY = 'shift:mood.weight:higher'

describe('[deriveHypotheses]', () => {
  it('Given one strong shift, should create one unverified moderate log-odds record', () => {
    const observation = shiftObservation()
    const [only, ...rest] = derive({ observations: [observation] })
    expect(rest).toEqual([])
    expect(only?.key).toBe(KEY)
    expect(only?.key).not.toContain('2026')
    expect(only?.id).toBe(`${KEY}@${AS_OF}`)
    expect(only?.status).toBe('unverified')
    expect(only?.confidence.basis).toBe('log-odds')
    expect(only?.confidence.level).toBe('moderate')
    expect(only?.confidence.logit).toBeCloseTo(PRIOR + STRONG_WEIGHT, 10)
    expect(only?.confidence.logit).toBeCloseTo(0.5861, 4)
    expect(only?.support).toBe(0.8)
    expect(only?.supportDay).toBe(AS_OF_DAY)
    expect(only?.validFrom).toBe(observation.period.recent.after)
    expect(only?.statementKey).toBe('hypothesis.shift.higher')
    expect(only?.params).toEqual({ signal: 'mood.weight' })
    expect(only?.basedOn).toEqual([observation.id])
  })

  it('Given a low shift, should create nothing', () => {
    expect(derive({ observations: [shiftObservation({ level: 'low' })] })).toEqual([])
  })

  it('Given a moderate shift, should create a record with support 0.6', () => {
    const [only] = derive({ observations: [shiftObservation({ level: 'moderate' })] })
    expect(only?.support).toBe(0.6)
    expect(only?.confidence.logit).toBeCloseTo(0.0316, 4)
  })

  it('Given overlapping runs on consecutive days, should add only the new evidence id with its share', () => {
    const dayOne = deriveHypotheses(
      deriveInput({
        observations: [shiftObservation({ id: 'obs-day-1', evidenceIds: entryIds(14) })],
        asOf: '2026-10-09T12:00:00.000Z',
        asOfDay: '2026-10-09',
        activeDays: ['2026-10-09'],
      }),
    ).hypotheses
    const dayTwo = deriveHypotheses(
      deriveInput({
        observations: [shiftObservation({ id: 'obs-day-2', evidenceIds: entryIds(14, 2) })],
        previous: dayOne,
        activeDays: ['2026-10-09', '2026-10-10'],
      }),
    ).hypotheses
    const [before] = dayOne
    const [after, ...rest] = dayTwo
    expect(rest).toEqual([])
    expect(after?.confidence.components.evidence).toBeCloseTo(before!.confidence.components.evidence + STRONG_WEIGHT / 14, 10)
    expect(after?.evidence).toHaveLength(15)
    expect(after?.support).toBeCloseTo(0.8 * m + (1 - m), 10)
    expect(after?.basedOn).toEqual(['obs-day-1', 'obs-day-2'])
    expect(after?.unseenActiveDays).toBe(0)
    expect(after?.lastSeenAt).toBe(AS_OF)
    expect(after?.evidence.map((item) => item.id)).toEqual([...after!.evidence.map((item) => item.id)].sort())
  })

  it('Given the output fed back as previous, should be idempotent', () => {
    const input = deriveInput({
      observations: [shiftObservation(), associationObservation({ detail: 'full' })],
      activeDays: [AS_OF_DAY],
    })
    const first = deriveHypotheses(input).hypotheses
    const second = deriveHypotheses({ ...input, previous: first }).hypotheses
    expect(second).toEqual(first)
    const third = deriveHypotheses({ ...input, previous: second }).hypotheses
    expect(third).toEqual(first)
  })

  it('Given recent data that contradicts an older pattern, should expire the old record and open the new one', () => {
    const [older] = derive({ observations: [shiftObservation()], asOf: '2026-10-05T12:00:00.000Z', asOfDay: '2026-10-05' })
    const opposite = shiftObservation({ direction: 'lower', level: 'moderate', recentAfter: '2026-09-30T00:00:00.000Z' })
    const result = derive({ observations: [opposite], previous: [older!] })
    const old = result.find((h) => h.key === KEY)
    const fresh = result.find((h) => h.key === 'shift:mood.weight:lower')
    expect(result).toHaveLength(2)
    expect(old?.expiredAt).toBe(AS_OF)
    expect(old?.invalidAt).toBe('2026-09-30T00:00:00.000Z')
    expect(old?.contradictions).toBe(1)
    expect(old?.status).toBe('expired')
    expect(old!.confidence.logit).toBeLessThanOrEqual(older!.confidence.logit - 1.5 + 1e-10)
    expect(fresh?.expiredAt).toBeNull()
    expect(fresh?.validFrom).toBe('2026-09-30T00:00:00.000Z')
  })

  it('Given a low opposite observation, should not contradict and treat the record as unobserved', () => {
    const live = record({ support: 0.8, supportDay: '2026-10-07' })
    const opposite = shiftObservation({ direction: 'lower', level: 'low' })
    const result = derive({ observations: [opposite], previous: [live], activeDays: ['2026-10-08', '2026-10-09'] })
    expect(result).toHaveLength(1)
    expect(result[0]?.contradictions).toBe(0)
    expect(result[0]?.expiredAt).toBeNull()
    expect(result[0]?.support).toBeCloseTo(0.8 * m * m, 10)
    expect(result[0]?.unseenActiveDays).toBe(2)
  })

  it('Given active days and none, should freeze decay on missing days', () => {
    const live = record({ support: 0.6, supportDay: '2026-10-01', lastSeenAt: '2026-10-01T12:00:00.000Z' })
    const activeDays = [addDays('2026-10-01', 2), addDays('2026-10-01', 4), addDays('2026-10-01', 9), '2026-09-30', '2026-10-12']
    const [decayed] = derive({ previous: [live], activeDays })
    expect(decayed?.support).toBeCloseTo(0.6 * Math.pow(m, 3), 10)
    expect(decayed?.unseenActiveDays).toBe(3)
    const [frozen] = derive({ previous: [live], activeDays: [] })
    expect(frozen?.support).toBe(0.6)
    expect(frozen?.supportDay).toBe('2026-10-01')
  })

  it('Given enough unobserved active days, should expire by support at lastSeenAt', () => {
    const lastSeenAt = '2026-08-31T12:00:00.000Z'
    const live = record({ support: 0.8, supportDay: '2026-08-31', lastSeenAt })
    const activeDays = Array.from({ length: 40 }, (_, index) => addDays('2026-08-31', index + 1))
    const [expired] = derive({ previous: [live], activeDays })
    expect(expired?.support).toBeLessThan(0.15)
    expect(expired?.status).toBe('expired')
    expect(expired?.expiredAt).toBe(AS_OF)
    expect(expired?.invalidAt).toBe(lastSeenAt)
  })

  it('Given a record last seen 181 days ago with high support, should expire by the historical cap', () => {
    const lastSeenAt = isoDaysBefore(AS_OF, 181)
    const stale = record({ support: 0.9, supportDay: AS_OF_DAY, lastSeenAt })
    const [expired] = derive({ previous: [stale] })
    expect(expired?.status).toBe('expired')
    expect(expired?.invalidAt).toBe(lastSeenAt)
    const fresh = record({ support: 0.9, supportDay: AS_OF_DAY, lastSeenAt: isoDaysBefore(AS_OF, 180) })
    expect(derive({ previous: [fresh] })[0]?.expiredAt).toBeNull()
  })

  it('Given evaluatedKinds of shift only, should leave association records and observations alone', () => {
    const association = record({
      id: 'association:temperature.mood:higher@2026-10-01T12:00:00.000Z',
      key: 'association:temperature.mood:higher',
      subject: 'association:temperature.mood',
      kind: 'association',
      statementKey: 'hypothesis.association.spearman.higher',
      params: { test: 'temperature.mood' },
      support: 0.7,
      evidence: [{ id: 'event:entry-9', weight: 0.4 }],
    })
    const result = derive({
      observations: [associationObservation({ direction: 'lower' }), associationObservation()],
      previous: [association],
      activeDays: [addDays('2026-10-01', 1), addDays('2026-10-01', 2)],
      evaluatedKinds: ['shift'],
    })
    expect(result).toHaveLength(1)
    expect(result[0]?.support).toBe(0.7)
    expect(result[0]?.supportDay).toBe('2026-10-01')
    expect(result[0]?.evidence).toEqual(association.evidence)
    expect(result[0]?.expiredAt).toBeNull()
  })

  it('Given a rejected key and a new qualifying observation, should create nothing and freeze the rejected record', () => {
    const rejected = record()
    const reject = claim({ verdict: 'reject' })
    const result = derive({ observations: [shiftObservation()], previous: [rejected], claims: [reject], activeDays: [AS_OF_DAY] })
    expect(result).toHaveLength(1)
    expect(result[0]?.status).toBe('rejected_by_user')
    expect(result[0]?.support).toBe(rejected.support)
    expect(result[0]?.supportDay).toBe(rejected.supportDay)
    expect(result[0]?.evidence).toEqual(rejected.evidence)
  })

  it('Given an already expired record whose key is later rejected, should report rejected', () => {
    const expired = record({ expiredAt: '2026-10-03T00:00:00.000Z' })
    const [only] = derive({ previous: [expired], claims: [claim({ verdict: 'reject' })] })
    expect(only?.status).toBe('rejected_by_user')
  })

  it('Given a rejection followed by an undo, should update the record again', () => {
    const rejected = record()
    const claims = [claim({ verdict: 'reject' }), claim({ id: 'claim-2', verdict: 'undo', at: '2026-10-06T00:00:00.000Z' })]
    const result = derive({ observations: [shiftObservation()], previous: [rejected], claims })
    expect(result).toHaveLength(1)
    expect(result[0]?.status).toBe('unverified')
    expect(result[0]?.lastSeenAt).toBe(AS_OF)
  })

  it('Given a confirm older than a record, should leave the new record unverified', () => {
    const newer = record({ recordedAt: '2026-10-08T00:00:00.000Z', lastSeenAt: '2026-10-08T00:00:00.000Z' })
    const [only] = derive({ previous: [newer], claims: [claim({ at: '2026-10-05T12:00:00.000Z' })] })
    expect(only?.status).toBe('unverified')
  })

  it('Given a confirmed record, should decay with half-life 26 and gain exactly ln 9 in log-odds', () => {
    const live = record({ support: 0.8, supportDay: '2026-10-05' })
    const activeDays = [addDays('2026-10-05', 1), addDays('2026-10-05', 2), addDays('2026-10-05', 3)]
    const [plain] = derive({ previous: [live], activeDays })
    const [confirmed] = derive({ previous: [live], activeDays, claims: [claim()] })
    expect(confirmed?.status).toBe('confirmed_by_user')
    expect(confirmed?.support).toBeCloseTo(0.8 * Math.pow(0.5, 3 / 26), 10)
    expect(plain?.support).toBeCloseTo(0.8 * Math.pow(0.5, 3 / 13), 10)
    expect(confirmed!.confidence.logit - plain!.confidence.logit).toBeCloseTo(Math.log(9), 10)
  })

  it('Given an association observation, should create a record at logit 0.9445 keyed with its detail', () => {
    const observation = associationObservation({ detail: 'full', focusLabel: 'work' })
    const [only] = derive({ observations: [observation] })
    expect(only?.confidence.logit).toBeCloseTo(PRIOR + Math.log(6), 10)
    expect(only?.confidence.logit).toBeCloseTo(0.9445, 4)
    expect(only?.confidence.probability).toBeCloseTo(0.72, 2)
    expect(only?.confidence.level).toBe('moderate')
    expect(only?.key).toBe(observation.id)
    expect(only?.validFrom).toBe(AS_OF)
    expect(only?.statementKey).toBe('hypothesis.association.spearman.higher')
    expect(only?.params).toEqual({ test: 'temperature.mood', detail: 'full', focusLabel: 'work' })
  })

  it('Given the same association test with a different detail, should contradict', () => {
    const [older] = derive({ observations: [associationObservation({ detail: 'full' })], asOf: '2026-10-05T12:00:00.000Z', asOfDay: '2026-10-05' })
    const result = derive({ observations: [associationObservation({ detail: 'new' })], previous: [older!] })
    const old = result.find((h) => h.key === older!.key)
    expect(old?.status).toBe('expired')
    expect(old?.contradictions).toBe(1)
    expect(old?.invalidAt).toBe(AS_OF)
    expect(result).toHaveLength(2)
  })

  it('Given label shifts for different labels, should only contradict within the same label', () => {
    const work = (direction: 'more' | 'less') => labelShiftObservation({ label: 'work', direction })
    const [moreWork] = derive({ observations: [work('more')], asOf: '2026-10-05T12:00:00.000Z', asOfDay: '2026-10-05' })
    const lessRest = labelShiftObservation({ label: 'rest', direction: 'less' })
    const unrelated = derive({ observations: [lessRest], previous: [moreWork!] })
    expect(unrelated.find((h) => h.key === moreWork!.key)?.contradictions).toBe(0)
    expect(unrelated.find((h) => h.key === moreWork!.key)?.expiredAt).toBeNull()
    const related = derive({ observations: [work('less')], previous: [moreWork!] })
    expect(related.find((h) => h.key === moreWork!.key)?.contradictions).toBe(1)
    expect(moreWork?.subject).toBe('label-shift:note.tag:work')
  })

  it('Given deep-frozen inputs, should not throw and not mutate them', () => {
    const input = deriveInput({
      observations: [shiftObservation(), shiftObservation({ direction: 'lower', signal: 'sleep.hours' })],
      previous: [record(), record({ id: 'other', key: 'shift:sleep.hours:higher', subject: 'shift:sleep.hours' })],
      claims: [claim()],
      activeDays: [addDays('2026-10-01', 2), addDays('2026-10-01', 3)],
    })
    const snapshot = JSON.parse(JSON.stringify(input))
    deepFreeze(input)
    expect(() => deriveHypotheses(input)).not.toThrow()
    expect(JSON.parse(JSON.stringify(input))).toEqual(snapshot)
  })

  it('Given shuffled inputs, should produce deep-equal output', () => {
    const older = (overrides: Partial<Hypothesis>) => record(overrides)
    const observations = [
      shiftObservation({ id: 'a1' }),
      shiftObservation({ id: 'a0' }),
      shiftObservation({ signal: 'sleep.hours', direction: 'lower', level: 'moderate' }),
      associationObservation({ detail: 'full' }),
      labelShiftObservation({ label: 'work', direction: 'more' }),
    ]
    const previous = [
      older({ id: 'p1', key: 'shift:sleep.hours:higher', subject: 'shift:sleep.hours' }),
      older({ id: 'p2', recordedAt: '2026-10-02T00:00:00.000Z' }),
      older({ id: 'p3', recordedAt: '2026-10-01T00:00:00.000Z' }),
      older({ id: 'p4', key: 'shift:mood.weight:lower', subject: 'shift:mood.weight', statementKey: 'hypothesis.shift.lower' }),
    ]
    const claims = [
      claim({ id: 'c1' }),
      claim({ id: 'c2', verdict: 'undo', at: '2026-10-06T00:00:00.000Z' }),
      claim({ id: 'c3', hypothesisKey: 'shift:mood.weight:lower', verdict: 'reject' }),
    ]
    const activeDays = ['2026-10-03', '2026-10-05', '2026-10-05', '2026-10-08', '2026-10-10']
    const run = (shuffled: boolean) =>
      deriveHypotheses(
        deriveInput({
          observations: shuffled ? [...observations].reverse() : observations,
          previous: shuffled ? [...previous].reverse() : previous,
          claims: shuffled ? [...claims].reverse() : claims,
          activeDays: shuffled ? [...activeDays].reverse() : activeDays,
        }),
      )
    expect(run(true)).toEqual(run(false))
  })

  it('Given an invalid asOf or asOfDay, should return previous unchanged', () => {
    const previous = [record()]
    const observations = [shiftObservation()]
    expect(deriveHypotheses(deriveInput({ asOf: 'nonsense', previous, observations })).hypotheses).toEqual(previous)
    expect(deriveHypotheses(deriveInput({ asOfDay: '10/10/2026', previous, observations })).hypotheses).toEqual(previous)
  })

  it('Given the system clock moved far away, should produce identical output', () => {
    const input = deriveInput({ observations: [shiftObservation()], previous: [record()], activeDays: ['2026-10-05'] })
    const baseline = deriveHypotheses(input)
    vi.useFakeTimers()
    vi.setSystemTime(new Date(Date.UTC(2099, 0, 1) + MS_PER_DAY))
    expect(deriveHypotheses(input)).toEqual(baseline)
  })
})

afterEach(() => {
  vi.useRealTimers()
})
