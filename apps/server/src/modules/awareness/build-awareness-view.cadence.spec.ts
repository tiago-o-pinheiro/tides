import { describe, expect, it, vi } from 'vitest'
import type { OpportunityShow } from '@tides/awareness-engine'
import { buildAwarenessView, type AwarenessViewDeps } from './build-awareness-view'
import {
  FakeAwarenessOpportunities,
  FakeAwarenessRepository,
  FakeAwarenessStates,
  FakeAwarenessConsents,
  NOW,
  TODAY,
  evidenceOf,
  hypothesis,
  themeMoodHypothesis,
} from './awareness.fixtures'

const SHIFT_KEY = 'shift:mood.weight:higher'
const THEME_KEY = 'association:label:memory.theme:work:mood.weight:higher'

const two = () => [hypothesis({ evidence: evidenceOf(['e1', 'e2'], 1.5) }), themeMoodHypothesis('work')]

const dayBefore = (days: number): string => new Date(NOW.getTime() - days * 86_400_000).toISOString().slice(0, 10)

const shows = (key: string, daysBefore: readonly number[]): OpportunityShow[] =>
  daysBefore.map((offset) => ({ key, type: 'echoes_card', localDay: dayBefore(offset) }))

const setup = (
  overrides: Partial<AwarenessViewDeps> = {},
  stored = two(),
  opportunities = new FakeAwarenessOpportunities(),
  states = new FakeAwarenessStates(),
) => {
  const repository = new FakeAwarenessRepository(stored)
  const loadHypotheses = vi.spyOn(repository, 'loadHypotheses')
  const deps: AwarenessViewDeps = {
    repository,
    states,
    opportunities,
    consents: new FakeAwarenessConsents(),
    featureEnabled: () => true,
    loadEvidenceEntries: vi.fn(async () => [
      { id: 'e1', day: '2026-10-04' },
      { id: 'e2', day: '2026-10-05' },
    ]),
    now: () => NOW,
    ...overrides,
  }
  return { deps, opportunities, states, loadHypotheses, build: () => buildAwarenessView(deps, 'user-1', TODAY) }
}

describe('[buildAwarenessView] enabled', () => {
  it('Given consent granted and nothing to say, should still answer enabled', async () => {
    const { build } = setup({}, [])

    expect(await build()).toEqual({
      impressions: [],
      setAside: [],
      echoes: null,
      enabled: true,
      consent: 'granted',
      offerable: true,
    })
  })

  it('Given the server flag off, should answer the empty disabled view and touch nothing', async () => {
    const { build, states, opportunities, loadHypotheses } = setup({ featureEnabled: () => false })

    expect(await build()).toEqual({
      impressions: [],
      setAside: [],
      echoes: null,
      enabled: false,
      consent: 'granted',
      offerable: false,
    })
    expect(loadHypotheses).not.toHaveBeenCalled()
    expect(states.saves).toEqual([])
    expect(opportunities.rows).toEqual([])
  })

  it('Given consent withdrawn, should answer the empty disabled view and touch nothing', async () => {
    const { build, states, opportunities, loadHypotheses } = setup({
      consents: new FakeAwarenessConsents({ standing: 'withdrawn' }),
    })

    expect(await build()).toEqual({
      impressions: [],
      setAside: [],
      echoes: null,
      enabled: false,
      consent: 'withdrawn',
      offerable: true,
    })
    expect(loadHypotheses).not.toHaveBeenCalled()
    expect(states.saves).toEqual([])
    expect(opportunities.rows).toEqual([])
  })

  it('Given a never-chosen account that may be offered, should answer disabled and offerable', async () => {
    const { build, states, loadHypotheses } = setup({
      consents: new FakeAwarenessConsents({ standing: 'never-chosen' }),
    })

    expect(await build()).toEqual({
      impressions: [],
      setAside: [],
      echoes: null,
      enabled: false,
      consent: 'never-chosen',
      offerable: true,
    })
    expect(loadHypotheses).not.toHaveBeenCalled()
    expect(states.saves).toEqual([])
  })

  it('Given a never-chosen account under 16, should answer disabled and not offerable', async () => {
    const { build } = setup({
      consents: new FakeAwarenessConsents({ standing: 'never-chosen', birthDate: new Date('2012-01-01T00:00:00.000Z') }),
    })

    expect(await build()).toMatchObject({ enabled: false, consent: 'never-chosen', offerable: false })
  })

  it('Given a never-chosen account that has not accepted the current Terms, should answer not offerable', async () => {
    const { build } = setup({
      consents: new FakeAwarenessConsents({ standing: 'never-chosen', termsAcceptedVersion: null }),
    })

    expect(await build()).toMatchObject({ enabled: false, consent: 'never-chosen', offerable: false })
  })

  it('Given a grant stored under any version label, should answer enabled', async () => {
    const { build } = setup({ consents: new FakeAwarenessConsents({ version: 'awareness-consent:0' }) })

    expect(await build()).toMatchObject({ enabled: true, consent: 'granted' })
  })

  it('Given the flag off, should not even read the consent record for the effective check', async () => {
    const consents = new FakeAwarenessConsents()
    const isEffective = vi.spyOn(consents, 'isEffective')
    await setup({ featureEnabled: () => false, consents }).build()

    expect(isEffective).not.toHaveBeenCalled()
  })
})

describe('[buildAwarenessView] the show history', () => {
  it('Given a new pick, should record one shown row for the day', async () => {
    const { build, opportunities } = setup()

    const view = await build()

    expect(view.echoes).toEqual({ key: SHIFT_KEY })
    expect(opportunities.rows).toEqual([{ key: SHIFT_KEY, type: 'echoes_card', localDay: TODAY, status: 'shown' }])
  })

  it('Given the same day read twice, should keep a single row', async () => {
    const { build, opportunities } = setup()

    await build()
    await build()

    expect(opportunities.rows).toHaveLength(1)
  })

  it('Given a key that was acted on, should not turn it back into shown on a later read', async () => {
    const { build, opportunities } = setup()
    await build()
    await opportunities.markActed('user-1', { type: 'echoes_card', key: SHIFT_KEY, localDay: TODAY })

    await build()

    expect(opportunities.rows[0]?.status).toBe('acted')
  })

  it('Given a null pick, should record nothing', async () => {
    const { build, opportunities } = setup({}, [])

    await build()

    expect(opportunities.rows).toEqual([])
  })

  it('Given a null pick this morning and a candidate later, should record the later pick', async () => {
    const states = new FakeAwarenessStates({ echoesDay: TODAY, echoesKey: null })
    const { build, opportunities } = setup({}, two(), new FakeAwarenessOpportunities(), states)

    await build()

    expect(opportunities.rows.map((row) => row.key)).toEqual([SHIFT_KEY])
  })
})

describe('[buildAwarenessView] resting', () => {
  it('Given the first candidate shown on three earlier days, should rest it and pick the next', async () => {
    const opportunities = new FakeAwarenessOpportunities(shows(SHIFT_KEY, [5, 4, 3]))
    const { build } = setup({}, two(), opportunities)

    expect((await build()).echoes).toEqual({ key: THEME_KEY })
  })

  it('Given the third show was yesterday, should rest it today', async () => {
    const opportunities = new FakeAwarenessOpportunities(shows(SHIFT_KEY, [3, 2, 1]))
    const { build } = setup({}, two(), opportunities)

    expect((await build()).echoes).toEqual({ key: THEME_KEY })
  })

  it('Given a rest that ended 15 days after the third show, should pick it again', async () => {
    const opportunities = new FakeAwarenessOpportunities(shows(SHIFT_KEY, [17, 16, 15]))
    const { build } = setup({}, two(), opportunities)

    expect((await build()).echoes).toEqual({ key: SHIFT_KEY })
  })

  it('Given every candidate resting, should return no pick and store the empty day', async () => {
    const opportunities = new FakeAwarenessOpportunities(shows(SHIFT_KEY, [3, 2, 1]))
    const { build, states } = setup({}, [hypothesis({ evidence: evidenceOf(['e1', 'e2'], 1.5) })], opportunities)

    expect((await build()).echoes).toBeNull()
    expect(states.record).toMatchObject({ echoesDay: TODAY, echoesKey: null })
  })

  it('Given a same-day retry after an empty pick, should still honour the rest', async () => {
    const opportunities = new FakeAwarenessOpportunities(shows(SHIFT_KEY, [3, 2, 1]))
    const states = new FakeAwarenessStates({ echoesDay: TODAY, echoesKey: null })
    const { build } = setup({}, [hypothesis({ evidence: evidenceOf(['e1', 'e2'], 1.5) })], opportunities, states)

    expect((await build()).echoes).toBeNull()
    expect(states.saves).toEqual([])
  })

  it('Given shows older than the lookback, should not be loaded', async () => {
    const opportunities = new FakeAwarenessOpportunities(shows(SHIFT_KEY, [200, 199, 198]))
    const loadShows = vi.spyOn(opportunities, 'loadShows')
    await setup({}, two(), opportunities).build()

    expect(loadShows).toHaveBeenCalledWith('user-1', 'echoes_card', dayBefore(180))
  })

  it('Given a pick already made today, should not load the history at all', async () => {
    const opportunities = new FakeAwarenessOpportunities()
    const loadShows = vi.spyOn(opportunities, 'loadShows')
    const states = new FakeAwarenessStates({ echoesDay: TODAY, echoesKey: SHIFT_KEY })
    await setup({}, two(), opportunities, states).build()

    expect(loadShows).not.toHaveBeenCalled()
  })
})
