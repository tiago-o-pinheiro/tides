import { describe, it, expect } from 'vitest'
import { epochDayToDayKey, dayKeyToEpochDay, type AwarenessEvent, type Hypothesis } from '@tides/awareness-engine'
import {
  ASSOCIATION_EVERY_N_DAYS,
  diffHypotheses,
  renderAwarenessReport,
  replayAwareness,
} from './awareness-report-logic'

const LAST_DAY = '2026-10-10'
const TOTAL_DAYS = 70

const syntheticEvents = (): AwarenessEvent[] =>
  Array.from({ length: TOTAL_DAYS }, (_, index) => {
    const offsetDays = TOTAL_DAYS - 1 - index
    const dayKey = epochDayToDayKey(dayKeyToEpochDay(LAST_DAY) - offsetDays)
    const recent = offsetDays <= 13
    const moodWeight = recent ? 3 + (index % 2) : index % 3 === 0 ? 2 : 1
    const sleepy = recent && index % 4 !== 0
    return {
      id: `entry-${dayKey}`,
      at: `${dayKey}T19:30:00.000Z`,
      kind: 'check-in',
      localDay: dayKey,
      measures: { moodWeight, strength: moodWeight + 1 },
      labels: {
        'mood.word': [moodWeight >= 3 ? 'heavy' : 'calm'],
        'memory.theme': sleepy ? ['sleep', 'work'] : ['work'].slice(0, index % 3 === 0 ? 1 : 0),
      },
    }
  })

const hypothesis = (overrides: Partial<Hypothesis>): Hypothesis => ({
  id: 'shift:mood.weight:higher@2026-10-01T19:00:00.000Z',
  key: 'shift:mood.weight:higher',
  subject: 'shift:mood.weight',
  kind: 'shift',
  statementKey: 'hypothesis.shift.higher',
  params: { signal: 'mood.weight' },
  basedOn: [],
  evidence: [],
  confidence: {
    basis: 'log-odds',
    logit: 0,
    probability: 0.5,
    level: 'low',
    components: { prior: 0, evidence: 0, user: 0, conflict: 0, age: 0 },
  },
  support: 0.7,
  supportDay: '2026-10-01',
  unseenActiveDays: 0,
  contradictions: 0,
  validFrom: '2026-09-20T19:00:00.000Z',
  invalidAt: null,
  recordedAt: '2026-10-01T19:00:00.000Z',
  expiredAt: null,
  lastSeenAt: '2026-10-01T19:00:00.000Z',
  status: 'unverified',
  ...overrides,
})

describe('[diffHypotheses]', () => {
  it('Given a new id, a contradicted close and a plain expiry, should sort each into its own list', () => {
    const live = hypothesis({})
    const lapsing = hypothesis({ id: 'a@1', key: 'a' })
    const flipping = hypothesis({ id: 'b@1', key: 'b' })
    const after = [
      hypothesis({ id: 'c@2', key: 'c' }),
      { ...lapsing, expiredAt: '2026-10-02T00:00:00.000Z' },
      { ...flipping, expiredAt: '2026-10-02T00:00:00.000Z', contradictions: 1 },
      live,
    ]
    const result = diffHypotheses([live, lapsing, flipping], after)
    expect(result.created.map((item) => item.key)).toEqual(['c'])
    expect(result.contradicted.map((item) => item.key)).toEqual(['b'])
    expect(result.expired.map((item) => item.key)).toEqual(['a'])
  })

  it('Given an already closed record, should not report it again', () => {
    const closed = hypothesis({ expiredAt: '2026-10-02T00:00:00.000Z' })
    const result = diffHypotheses([closed], [closed])
    expect([...result.created, ...result.contradicted, ...result.expired]).toEqual([])
  })
})

describe('[replayAwareness]', () => {
  const events = syntheticEvents()
  const ticks = { value: 0 }
  const replay = replayAwareness({ events, userId: 'user-1', clock: () => (ticks.value += 1) })

  it('Given 70 days of check-ins, should replay only the last 60, oldest first', () => {
    expect(replay.days).toHaveLength(60)
    expect(replay.days[0]!.dayKey < replay.days[59]!.dayKey).toBe(true)
    expect(replay.days[59]!.dayKey).toBe(LAST_DAY)
  })

  it('Given the association cadence, should run it on every 7th replay day and the last one only', () => {
    const ran = replay.days.map((day, index) => [index, day.ranAssociations] as const).filter(([, flag]) => flag)
    const indexes = ran.map(([index]) => index)
    expect(indexes).toContain(59)
    for (const index of indexes.filter((index) => index !== 59)) {
      expect((index + 1) % ASSOCIATION_EVERY_N_DAYS).toBe(0)
    }
    expect(indexes).toHaveLength(Math.floor(60 / ASSOCIATION_EVERY_N_DAYS) + 1)
  })

  it('Given a heavier recent fortnight, should end with a live mood-weight shift hypothesis', () => {
    const final = replay.days[59]!.hypotheses
    const shift = final.find((item) => item.key === 'shift:mood.weight:higher')
    expect(shift).toBeDefined()
    expect(shift!.expiredAt).toBeNull()
  })

  it('Given a clock, should total per-day timings into the replay total', () => {
    const summed = replay.days.reduce((total, day) => total + day.timing.shift, 0)
    expect(replay.totalTiming.shift).toBe(summed)
    expect(summed).toBeGreaterThan(0)
  })

  it('Given no events, should return an empty replay', () => {
    expect(replayAwareness({ events: [], userId: 'user-1' }).days).toEqual([])
  })
})

describe('[renderAwarenessReport]', () => {
  const replay = replayAwareness({ events: syntheticEvents(), userId: 'user-1' })
  const markdown = renderAwarenessReport({
    email: 'awareness@tides.test',
    generatedAt: 'Sun Oct 18 2026',
    entryCount: 70,
    replay,
    themes: [],
  })

  it('Given a replay, should render the four sections', () => {
    for (const heading of ['## Final hypotheses', '## Timeline', '## Latest-day observations', '## Timing']) {
      expect(markdown).toContain(heading)
    }
  })

  it('Given a live hypothesis, should list its key with probability and support to two decimals', () => {
    expect(markdown).toMatch(/\| shift:mood\.weight:higher \| hypothesis\.shift\.higher \|.*\| \d\.\d{2} \| \d\.\d{2} \|/)
  })
})
