import { describe, expect, it, vi } from 'vitest'
import type { AwarenessViewDeps } from '../build-awareness-view'
import {
  FakeAwarenessOpportunities,
  FakeAwarenessRepository,
  FakeAwarenessStates,
  FakeAwarenessConsents,
  NOW,
  TODAY,
  hypothesis,
} from '../awareness.fixtures'
import { PostAwarenessClaimUseCase } from './post-awareness-claim.use-case'

const KEY = 'shift:mood.weight:higher'

const setup = (overrides: Partial<AwarenessViewDeps> = {}) => {
  const repository = new FakeAwarenessRepository([hypothesis()])
  const opportunities = new FakeAwarenessOpportunities([{ key: KEY, type: 'echoes_card', localDay: TODAY }])
  const deps: AwarenessViewDeps = {
    repository,
    states: new FakeAwarenessStates(),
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
  const post = (verdict: 'confirm' | 'reject' | 'undo', key = KEY) =>
    new PostAwarenessClaimUseCase(deps).execute('user-1', { key, verdict }, TODAY)
  return { repository, opportunities, post }
}

describe('[PostAwarenessClaimUseCase] consent', () => {
  it('Given a normal claim, should answer an enabled view', async () => {
    const { post } = setup()

    expect((await post('confirm')).enabled).toBe(true)
  })

  it('Given the server flag off, should append nothing and answer the disabled view', async () => {
    const { repository, post } = setup({ featureEnabled: () => false })

    const view = await post('confirm')

    expect(view).toMatchObject({ impressions: [], setAside: [], echoes: null, enabled: false, offerable: false })
    expect(repository.claims).toEqual([])
    expect(repository.saved).toEqual([])
  })

  it('Given consent withdrawn, should append nothing and answer the disabled view without a 404 for an unknown key', async () => {
    const { repository, post } = setup({ consents: new FakeAwarenessConsents({ standing: 'withdrawn' }) })

    const view = await post('confirm', 'no-such-key')

    expect(view.enabled).toBe(false)
    expect(repository.claims).toEqual([])
  })
})

describe('[PostAwarenessClaimUseCase] the show history', () => {
  it('Given a claim on the key shown today, should mark that row acted', async () => {
    const { opportunities, post } = setup()

    await post('confirm')

    expect(opportunities.rows).toEqual([{ key: KEY, type: 'echoes_card', localDay: TODAY, status: 'acted' }])
  })

  it('Given a no-op claim, should leave the row shown', async () => {
    const { opportunities, post } = setup()
    await post('undo')

    expect(opportunities.rows[0]?.status).toBe('shown')
  })

  it('Given a claim on a key that was shown on another day, should leave that row alone', async () => {
    const { opportunities, post } = setup()
    opportunities.rows[0]!.localDay = '2026-10-10'

    await post('confirm')

    expect(opportunities.rows[0]?.status).toBe('shown')
  })

  it('Given a claim on a key that was never shown, should create no row', async () => {
    const { opportunities, post } = setup()
    opportunities.rows.length = 0

    await post('confirm')

    expect(opportunities.rows).toEqual([])
  })
})
