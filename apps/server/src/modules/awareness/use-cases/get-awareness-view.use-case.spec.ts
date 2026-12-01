import { describe, expect, it, vi } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'
import type { HypothesisClaim } from '@tides/awareness-engine'
import type { AwarenessViewDeps } from '../build-awareness-view'
import type { EvidenceEntry } from '../repositories/awareness-events.repository'
import {
  FakeAwarenessRepository,
  FakeAwarenessStates,
  NOW,
  TODAY,
  consentedOn,
  hypothesis,
  evidenceOf,
  dayEvidenceOf,
  isoDaysBefore,
  themeMoodHypothesis,
  FakeAwarenessRetention,
  FakeAwarenessConsents,
} from '../awareness.fixtures'
import { GetAwarenessViewUseCase } from './get-awareness-view.use-case'

const entries = (ids: readonly string[], day = '2026-10-04'): EvidenceEntry[] => ids.map((id) => ({ id, day }))

const view = async (
  repository: FakeAwarenessRepository,
  states = new FakeAwarenessStates(),
  evidence: EvidenceEntry[] = entries(['e1', 'e2']),
  localDay = TODAY,
) => {
  const deps: AwarenessViewDeps = {
    repository,
    states,
    ...consentedOn(),
    loadEvidenceEntries: vi.fn(async () => evidence),
    now: () => NOW,
  }
  return new GetAwarenessViewUseCase(deps).execute('user-1', localDay)
}

const reject = (key: string): HypothesisClaim => ({
  id: `reject-${key}`,
  hypothesisKey: key,
  verdict: 'reject',
  at: isoDaysBefore(1),
  actor: 'user',
})

describe('[GetAwarenessViewUseCase]', () => {
  it('Given a shift recorded 14 days ago, should show it as a heavier impression with its evidence line', async () => {
    const result = await view(new FakeAwarenessRepository([hypothesis({ recordedAt: isoDaysBefore(14) })]))

    expect(result.impressions).toEqual([
      {
        key: 'shift:mood.weight:higher',
        sentence: { template: 'shift.heavier' },
        evidence: { count: 2, since: '2026-10-04' },
        state: 'unverified',
        group: 'shifting',
      },
    ])
  })

  it('Given a shift recorded 13 days ago, should hold it back', async () => {
    const recordedAt = new Date(NOW.getTime() - 13 * 86_400_000).toISOString()
    const result = await view(new FakeAwarenessRepository([hypothesis({ recordedAt })]))

    expect(result.impressions).toEqual([])
  })

  it('Given a lower mood-weight shift, should say lighter', async () => {
    const result = await view(
      new FakeAwarenessRepository([hypothesis({ key: 'shift:mood.weight:lower', id: 'l@x', statementKey: 'hypothesis.shift.lower' })]),
    )

    expect(result.impressions[0]?.sentence).toEqual({ template: 'shift.lighter' })
  })

  it('Given a mood.strength shift, should never show it', async () => {
    const strength = hypothesis({
      id: 's@x',
      key: 'shift:mood.strength:higher',
      subject: 'shift:mood.strength',
      params: { signal: 'mood.strength' },
    })
    const result = await view(new FakeAwarenessRepository([strength]))

    expect(result.impressions).toEqual([])
    expect(result.setAside).toEqual([])
  })

  it('Given a confirmed record at low level, should still show it as confirmed', async () => {
    const confirm: HypothesisClaim = { id: 'c1', hypothesisKey: 'shift:mood.weight:higher', verdict: 'confirm', at: isoDaysBefore(2), actor: 'user' }
    const lowRecord = hypothesis({
      evidence: evidenceOf(['e1'], 0),
    })
    const result = await view(new FakeAwarenessRepository([lowRecord], [confirm]))

    expect(result.impressions.map((impression) => impression.state)).toEqual(['confirmed'])
  })

  it('Given a rejected record, should list it as set-aside and not as an impression', async () => {
    const result = await view(new FakeAwarenessRepository([hypothesis()], [reject('shift:mood.weight:higher')]))

    expect(result.impressions).toEqual([])
    expect(result.setAside.map((impression) => impression.state)).toEqual(['set-aside'])
  })

  it('Given a claim newer than the stored status, should apply it before selecting', async () => {
    const stored = hypothesis({ status: 'unverified' })
    const confirm: HypothesisClaim = { id: 'c1', hypothesisKey: stored.key, verdict: 'confirm', at: isoDaysBefore(1), actor: 'user' }
    const result = await view(new FakeAwarenessRepository([stored], [confirm]))

    expect(result.impressions[0]?.state).toBe('confirmed')
  })

  it('Given an association about a theme, should be a holding impression listed after the shifting ones', async () => {
    const result = await view(
      new FakeAwarenessRepository([
        themeMoodHypothesis('work', { evidence: evidenceOf(['e1', 'e2'], 1.5) }),
        hypothesis(),
      ]),
      new FakeAwarenessStates(),
      entries(['e1', 'e2']),
    )

    expect(result.impressions.map((impression) => [impression.group, impression.sentence])).toEqual([
      ['shifting', { template: 'shift.heavier' }],
      ['holding', { template: 'theme-mood.heavier', theme: 'work' }],
    ])
  })

  it('Given a label-shift on a mood word slot and on a theme, should map both to their sentences', async () => {
    const word = hypothesis({
      id: 'w@x',
      key: 'label-shift:mood.word:3:more',
      subject: 'label-shift:mood.word:3',
      kind: 'label-shift',
      params: { signal: 'mood.word', label: '3' },
    })
    const theme = hypothesis({
      id: 't@x',
      key: 'label-shift:memory.theme:sleep:less',
      subject: 'label-shift:memory.theme:sleep',
      kind: 'label-shift',
      params: { signal: 'memory.theme', label: 'sleep' },
      recordedAt: isoDaysBefore(1),
    })
    const result = await view(new FakeAwarenessRepository([word, theme]))

    expect(result.impressions.map((impression) => impression.sentence).sort((a, b) => a.template.localeCompare(b.template))).toEqual([
      { template: 'theme-shift.less', theme: 'sleep' },
      { template: 'word-shift.more', wordSlot: 3 },
    ])
  })

  it('Given a label outside the vocabulary or an unknown slot, should drop the record', async () => {
    const odd = [
      hypothesis({ id: 'a@x', key: 'label-shift:memory.theme:nonsense:more', kind: 'label-shift', params: { signal: 'memory.theme', label: 'nonsense' } }),
      hypothesis({ id: 'b@x', key: 'label-shift:mood.word:7:more', kind: 'label-shift', params: { signal: 'mood.word', label: '7' } }),
      hypothesis({ id: 'c@x', key: 'association:temperature.mood:higher', kind: 'association', params: { test: 'temperature.mood' } }),
    ]
    const result = await view(new FakeAwarenessRepository(odd))

    expect(result.impressions).toEqual([])
  })

  it('Given evidence for a safety-flagged entry, should not count it', async () => {
    const result = await view(new FakeAwarenessRepository([hypothesis()]), new FakeAwarenessStates(), entries(['e1']))

    expect(result.impressions[0]?.evidence.count).toBe(1)
  })

  it('Given a record whose every entry is gone, should drop it', async () => {
    const result = await view(new FakeAwarenessRepository([hypothesis()]), new FakeAwarenessStates(), [])

    expect(result.impressions).toEqual([])
  })

  it('Given the earliest evidence day, should report it as since', async () => {
    const evidence = [{ id: 'e1', day: '2026-10-09' }, { id: 'e2', day: '2026-10-02' }]
    const result = await view(new FakeAwarenessRepository([hypothesis()]), new FakeAwarenessStates(), evidence)

    expect(result.impressions[0]?.evidence).toEqual({ count: 2, since: '2026-10-02' })
  })

  it('Given all the evidence ids of every record, should read them with one query', async () => {
    const loadEvidenceEntries = vi.fn(async (_userId: string, _ids: readonly string[]) => entries(['e1', 'e2', 'e3']))
    const repository = new FakeAwarenessRepository([
      hypothesis(),
      themeMoodHypothesis('work', { evidence: evidenceOf(['e3'], 1.5) }),
    ])
    await new GetAwarenessViewUseCase({ repository, states: new FakeAwarenessStates(), ...consentedOn(), loadEvidenceEntries, now: () => NOW }).execute('user-1', TODAY)

    expect(loadEvidenceEntries).toHaveBeenCalledTimes(1)
    expect([...(loadEvidenceEntries.mock.calls[0]?.[1] ?? [])].sort()).toEqual(['e1', 'e2', 'e3'])
  })

  describe('association evidence', () => {
    const noLookup = async (repository: FakeAwarenessRepository) => {
      const loadEvidenceEntries = vi.fn(async () => [] as EvidenceEntry[])
      const result = await new GetAwarenessViewUseCase({ repository, states: new FakeAwarenessStates(), ...consentedOn(), loadEvidenceEntries, now: () => NOW }).execute('user-1', TODAY)
      return { result, loadEvidenceEntries }
    }

    it('Given an association with only day evidence, should surface it with the distinct day count and earliest day', async () => {
      const { result, loadEvidenceEntries } = await noLookup(
        new FakeAwarenessRepository([
          themeMoodHypothesis('work', { evidence: dayEvidenceOf(['2026-10-06', '2026-10-02', '2026-10-06', '2026-10-09'], 1.5) }),
        ]),
      )

      expect(result.impressions).toEqual([
        {
          key: 'association:label:memory.theme:work:mood.weight:higher',
          sentence: { template: 'theme-mood.heavier', theme: 'work' },
          evidence: { count: 3, since: '2026-10-02' },
          state: 'unverified',
          group: 'holding',
        },
      ])
      expect(loadEvidenceEntries).toHaveBeenCalledWith('user-1', [])
    })

    it('Given only malformed day evidence, should drop the impression', async () => {
      const { result } = await noLookup(
        new FakeAwarenessRepository([
          themeMoodHypothesis('work', { evidence: dayEvidenceOf(['2026-13-40', 'garbage', ''], 1.5) }),
        ]),
      )

      expect(result.impressions).toEqual([])
    })

    it('Given a record with both kinds, should count event entries plus day refs not already covered by an event day', async () => {
      const result = await view(
        new FakeAwarenessRepository([
          themeMoodHypothesis('work', {
            evidence: [...evidenceOf(['e1', 'e2'], 1.5), ...dayEvidenceOf(['2026-10-04', '2026-10-01', '2026-10-02'], 1.5)],
          }),
        ]),
        new FakeAwarenessStates(),
        entries(['e1', 'e2'], '2026-10-04'),
      )

      expect(result.impressions[0]?.evidence).toEqual({ count: 4, since: '2026-10-01' })
    })
  })

  describe('the Echoes pick', () => {
    const two = () => [
      hypothesis({ evidence: evidenceOf(['e1', 'e2'], 1.5) }),
      themeMoodHypothesis('work'),
    ]

    it('Given the strongest unanswered conclusion, should pick it and store the pick for the day', async () => {
      const states = new FakeAwarenessStates()
      const result = await view(new FakeAwarenessRepository(two()), states)

      expect(result.echoes).toEqual({ key: 'shift:mood.weight:higher' })
      expect(states.record).toMatchObject({ echoesDay: TODAY, echoesKey: 'shift:mood.weight:higher', previousEchoesKey: null })
    })

    it('Given two reads on the same day, should return the same pick and write once', async () => {
      const repository = new FakeAwarenessRepository(two())
      const states = new FakeAwarenessStates()
      const first = await view(repository, states)
      const second = await view(repository, states)

      expect(second.echoes).toEqual(first.echoes)
      expect(states.saves).toHaveLength(1)
    })

    it('Given yesterday pick and another candidate, should rotate away from it', async () => {
      const states = new FakeAwarenessStates({ echoesDay: '2026-10-17', echoesKey: 'shift:mood.weight:higher' })
      const result = await view(new FakeAwarenessRepository(two()), states)

      expect(result.echoes).toEqual({ key: 'association:label:memory.theme:work:mood.weight:higher' })
      expect(states.record).toMatchObject({ previousEchoesKey: 'shift:mood.weight:higher', echoesDay: TODAY })
    })

    it('Given yesterday pick is the only candidate, should keep it', async () => {
      const states = new FakeAwarenessStates({ echoesDay: '2026-10-17', echoesKey: 'shift:mood.weight:higher' })
      const result = await view(new FakeAwarenessRepository([hypothesis()]), states)

      expect(result.echoes).toEqual({ key: 'shift:mood.weight:higher' })
    })

    it('Given nothing to pick, should store a null pick for the day and return null', async () => {
      const states = new FakeAwarenessStates()
      const result = await view(new FakeAwarenessRepository([]), states)

      expect(result.echoes).toBeNull()
      expect(states.record).toMatchObject({ echoesDay: TODAY, echoesKey: null })
    })

    it('Given a null pick this morning and a candidate later the same day, should pick and persist it keeping yesterday key', async () => {
      const states = new FakeAwarenessStates({ echoesDay: TODAY, echoesKey: null, previousEchoesKey: 'yesterday-key' })
      const result = await view(new FakeAwarenessRepository(two()), states)

      expect(result.echoes).not.toBeNull()
      expect(states.saves).toEqual([{ echoesDay: TODAY, echoesKey: result.echoes!.key }])
      expect(states.record).toMatchObject({ echoesKey: result.echoes!.key, previousEchoesKey: 'yesterday-key' })
    })

    it('Given a null pick today and still no candidate, should return null and write nothing', async () => {
      const states = new FakeAwarenessStates({ echoesDay: TODAY, echoesKey: null })
      const result = await view(new FakeAwarenessRepository([]), states)

      expect(result.echoes).toBeNull()
      expect(states.saves).toEqual([])
    })

    it('Given a non-null pick today that is no longer a candidate, should still return it and write nothing', async () => {
      const states = new FakeAwarenessStates({ echoesDay: TODAY, echoesKey: 'gone-key' })
      const result = await view(new FakeAwarenessRepository(two()), states)

      expect(result.echoes).toEqual({ key: 'gone-key' })
      expect(states.saves).toEqual([])
    })

    it('Given only confirmed impressions, should pick nothing', async () => {
      const confirm: HypothesisClaim = { id: 'c1', hypothesisKey: 'shift:mood.weight:higher', verdict: 'confirm', at: isoDaysBefore(1), actor: 'user' }
      const result = await view(new FakeAwarenessRepository([hypothesis()], [confirm]))

      expect(result.echoes).toBeNull()
    })

    it('Given an answer after the pick, should keep the same key for the rest of the day', async () => {
      const repository = new FakeAwarenessRepository(two())
      const states = new FakeAwarenessStates()
      const before = await view(repository, states)
      repository.claims = [{ id: 'c1', hypothesisKey: before.echoes!.key, verdict: 'confirm', at: isoDaysBefore(0), actor: 'user' }]
      const after = await view(repository, states)

      expect(after.echoes).toEqual(before.echoes)
    })
  })

  describe('the local day', () => {
    it.each(['2026-10-17', '2026-10-18', '2026-10-19'])('Given %s within a day of the UTC date, should accept it', async (localDay) => {
      await expect(view(new FakeAwarenessRepository(), new FakeAwarenessStates(), [], localDay)).resolves.toBeDefined()
    })

    it.each(['2026-10-16', '2026-10-20', '2026-02-30', '2026-13-01', '18-10-2026', 'today', '', '2026-10-18T00:00'])(
      'Given %j, should answer 400',
      async (localDay) => {
        await expect(view(new FakeAwarenessRepository(), new FakeAwarenessStates(), [], localDay)).rejects.toMatchObject({
          statusCode: 400,
        })
      },
    )

    it('Given an invalid day, should not touch the stored state', async () => {
      const states = new FakeAwarenessStates()
      await view(new FakeAwarenessRepository(), states, [], '2030-01-01').catch(() => undefined)

      expect(states.saves).toEqual([])
    })
  })
})

describe('[GetAwarenessViewUseCase] prune', () => {
  const pruneWith = async (consents: FakeAwarenessConsents, featureEnabled = true) => {
    const retention = new FakeAwarenessRetention()
    const deps: AwarenessViewDeps = {
      repository: new FakeAwarenessRepository(),
      states: new FakeAwarenessStates(),
      ...consentedOn(),
      consents,
      featureEnabled: () => featureEnabled,
      loadEvidenceEntries: vi.fn(async () => []),
      now: () => NOW,
    }
    const result = await new GetAwarenessViewUseCase(deps, retention).execute('user-1', TODAY)
    return { retention, result }
  }

  it('Given the switch off for a long time, should never erase from a read', async () => {
    const { retention, result } = await pruneWith(
      new FakeAwarenessConsents({ standing: 'withdrawn', withdrawnAt: new Date(NOW.getTime() - 200 * 86_400_000) }),
    )

    expect(retention.erased).toEqual([])
    expect(result.enabled).toBe(false)
  })

  it('Given the server flag off, should still prune closed records and orphaned claims', async () => {
    const { retention } = await pruneWith(new FakeAwarenessConsents(), false)

    expect(retention.pruned).toEqual([{ userId: 'user-1', cutoff: new Date(NOW.getTime() - 180 * 86_400_000) }])
    expect(retention.orphanPrunes).toEqual(['user-1'])
  })

  it('Given the prune fails, should log it and still answer the view', async () => {
    const retention = new FakeAwarenessRetention()
    retention.pruneClosedBefore = async () => {
      throw new Error('db down')
    }
    const deps: AwarenessViewDeps = {
      repository: new FakeAwarenessRepository(),
      states: new FakeAwarenessStates(),
      ...consentedOn(),
      consents: new FakeAwarenessConsents({ standing: 'withdrawn' }),
      loadEvidenceEntries: vi.fn(async () => []),
      now: () => NOW,
    }
    const log = { error: vi.fn() } as unknown as FastifyBaseLogger

    const result = await new GetAwarenessViewUseCase(deps, retention).execute('user-1', TODAY, log)

    expect(result.enabled).toBe(false)
    expect(log.error).toHaveBeenCalledOnce()
  })
})
