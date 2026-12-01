import { describe, expect, it, vi } from 'vitest'
import type { HypothesisClaim } from '@tides/awareness-engine'
import type { AwarenessViewDeps } from './build-awareness-view'
import {
  FakeAwarenessConsents,
  FakeAwarenessOpportunities,
  FakeAwarenessRepository,
  FakeAwarenessStates,
  NOW,
  TODAY,
  evidenceOf,
  hypothesis,
  themeMoodHypothesis,
} from './awareness.fixtures'
import { loadSeenObservations } from './load-seen-observations'

const depsFor = (
  hypotheses: ReturnType<typeof hypothesis>[],
  overrides: Partial<AwarenessViewDeps> = {},
  claims: HypothesisClaim[] = [],
): AwarenessViewDeps => ({
  repository: new FakeAwarenessRepository(hypotheses, claims),
  states: new FakeAwarenessStates(),
  opportunities: new FakeAwarenessOpportunities(),
  consents: new FakeAwarenessConsents(),
  featureEnabled: () => true,
  loadEvidenceEntries: vi.fn(async () => [
    { id: 'e1', day: '2026-10-04' },
    { id: 'e2', day: '2026-10-05' },
  ]),
  now: () => NOW,
  ...overrides,
})

const observe = (deps: AwarenessViewDeps) => loadSeenObservations('user-1', 'en', TODAY, undefined, deps)

const confirm = (key: string): HypothesisClaim => ({
  id: `confirm-${key}`,
  hypothesisKey: key,
  verdict: 'confirm',
  at: NOW.toISOString(),
  actor: 'user',
})

describe('[loadSeenObservations]', () => {
  it('Given an impression the person has not affirmed, should never include it', async () => {
    expect(await observe(depsFor([hypothesis({ evidence: evidenceOf(['e1', 'e2'], 1.5) })]))).toEqual([])
  })

  it('Given an affirmed impression, should render its sentence and evidence as the app does', async () => {
    const stored = hypothesis({ evidence: evidenceOf(['e1', 'e2'], 1.5) })
    const observations = await observe(depsFor([stored], {}, [confirm(stored.key)]))

    expect(observations).toEqual([
      {
        sentence: 'These past weeks, your days seem to have grown heavier.',
        evidence: 'from 2 check-ins, within one moon',
      },
    ])
  })

  it('Given an impression the person set aside, should never include it', async () => {
    const shown = hypothesis({ evidence: evidenceOf(['e1', 'e2'], 1.5) })
    const notReally: HypothesisClaim = {
      id: 'claim-1',
      hypothesisKey: shown.key,
      verdict: 'reject',
      at: new Date(NOW.getTime() + 1000).toISOString(),
      actor: 'user',
    }

    expect(await observe(depsFor([shown], {}, [confirm(shown.key)]))).toHaveLength(1)
    expect(await observe(depsFor([shown], {}, [confirm(shown.key), notReally]))).toEqual([])
  })

  it('Given the awareness flag off or consent not effective, should include nothing and read nothing', async () => {
    const loadHypotheses = vi.fn()
    const stored = [hypothesis({ evidence: evidenceOf(['e1', 'e2'], 1.5) })]
    const flagOff = depsFor(stored, { featureEnabled: () => false })
    flagOff.repository.loadHypotheses = loadHypotheses
    const withdrawn = depsFor(stored, { consents: new FakeAwarenessConsents({ standing: 'withdrawn' }) }, [confirm(stored[0]!.key)])
    withdrawn.repository.loadHypotheses = loadHypotheses

    expect(await observe(flagOff)).toEqual([])
    expect(await observe(withdrawn)).toEqual([])
    expect(loadHypotheses).not.toHaveBeenCalled()
  })

  it('Given more than three shown impressions, should keep three', async () => {
    const many = ['belonging', 'closeness', 'conflict', 'self-worth'].map((theme) =>
      themeMoodHypothesis(theme, { evidence: evidenceOf(['e1', 'e2'], 1.5) }),
    )

    expect(await observe(depsFor(many, {}, many.map((item) => confirm(item.key))))).toHaveLength(3)
  })

  it('Given a read that fails, should include nothing', async () => {
    const deps = depsFor([])
    deps.repository.loadHypotheses = vi.fn(async () => {
      throw new Error('down')
    })

    expect(await observe(deps)).toEqual([])
  })
})
