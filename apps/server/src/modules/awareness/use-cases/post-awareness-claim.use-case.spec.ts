import { describe, expect, it, vi } from 'vitest'
import { applyClaims, foldClaims, type HypothesisClaim } from '@tides/awareness-engine'
import type { AwarenessViewDeps } from '../build-awareness-view'
import {
  FakeAwarenessRepository,
  FakeAwarenessStates,
  NOW,
  TODAY,
  consentedOn,
  hypothesis,
  isoDaysBefore,
} from '../awareness.fixtures'
import { PostAwarenessClaimUseCase } from './post-awareness-claim.use-case'

const KEY = 'shift:mood.weight:higher'

const claimOf = (verdict: HypothesisClaim['verdict'], daysAgo: number, id = `${verdict}-${daysAgo}`): HypothesisClaim => ({
  id,
  hypothesisKey: KEY,
  verdict,
  at: isoDaysBefore(daysAgo),
  actor: 'user',
})

const setup = (claims: HypothesisClaim[] = []) => {
  const repository = new FakeAwarenessRepository([hypothesis()], claims)
  const states = new FakeAwarenessStates()
  let ticks = 0
  const deps: AwarenessViewDeps = {
    repository,
    states,
    ...consentedOn(),
    loadEvidenceEntries: vi.fn(async () => [
      { id: 'e1', day: '2026-10-04' },
      { id: 'e2', day: '2026-10-05' },
    ]),
    now: () => new Date(NOW.getTime() + 1000 * ticks++),
  }
  const post = (verdict: HypothesisClaim['verdict'], key = KEY, localDay = TODAY) =>
    new PostAwarenessClaimUseCase(deps).execute('user-1', { key, verdict }, localDay)
  return { repository, states, post }
}

describe('[PostAwarenessClaimUseCase]', () => {
  it('Given a confirm, should append one claim and return the view with the impression confirmed', async () => {
    const { repository, post } = setup()

    const view = await post('confirm')

    expect(repository.claims).toHaveLength(1)
    expect(repository.claims[0]).toMatchObject({ hypothesisKey: KEY, verdict: 'confirm', actor: 'user', at: expect.any(String) })
    expect(view.impressions.map((impression) => impression.state)).toEqual(['confirmed'])
  })

  it('Given a confirm that changes the standing, should save the re-scored record', async () => {
    const { repository, post } = setup()

    await post('confirm')

    expect(repository.saved).toHaveLength(1)
    expect(repository.saved[0]?.removedIds).toEqual([])
    expect(repository.saved[0]?.upserted[0]).toMatchObject({ key: KEY, status: 'confirmed_by_user' })
  })

  it('Given confirm when already confirmed, should append nothing and save nothing', async () => {
    const { repository, post } = setup([claimOf('confirm', 2)])

    const view = await post('confirm')

    expect(repository.claims).toHaveLength(1)
    expect(repository.saved).toEqual([])
    expect(view.impressions[0]?.state).toBe('confirmed')
  })

  it('Given reject when already rejected, should append nothing', async () => {
    const { repository, post } = setup([claimOf('reject', 2)])

    const view = await post('reject')

    expect(repository.claims).toHaveLength(1)
    expect(view.setAside).toHaveLength(1)
  })

  it('Given undo when there is nothing to undo, should append nothing', async () => {
    const { repository, post } = setup()

    await post('undo')

    expect(repository.claims).toEqual([])
    expect(repository.saved).toEqual([])
  })

  it('Given confirm twice then undo, should end unconfirmed rather than confirmed', async () => {
    const { repository, post } = setup()

    await post('confirm')
    await post('confirm')
    const view = await post('undo')

    expect(repository.claims.map((claim) => claim.verdict)).toEqual(['confirm', 'undo'])
    expect(view.impressions[0]?.state).toBe('unverified')
  })

  it('Given confirm then undo, should return to unverified', async () => {
    const { post } = setup()

    await post('confirm')
    const view = await post('undo')

    expect(view.impressions.map((impression) => impression.state)).toEqual(['unverified'])
  })

  it('Given reject then undo, should bring the impression back', async () => {
    const { post } = setup()

    const rejected = await post('reject')
    const restored = await post('undo')

    expect(rejected.impressions).toEqual([])
    expect(rejected.setAside).toHaveLength(1)
    expect(restored.impressions).toHaveLength(1)
    expect(restored.setAside).toEqual([])
  })

  it('Given a reject then a confirm over it, should replace the set-aside standing', async () => {
    const { post } = setup([claimOf('reject', 3)])

    const view = await post('confirm')

    expect(view.impressions[0]?.state).toBe('confirmed')
    expect(view.setAside).toEqual([])
  })

  it('Given confirm, reject, then undo, should fold to none rather than back to confirmed', async () => {
    const { repository, post } = setup()

    await post('confirm')
    await post('reject')
    const view = await post('undo')

    expect(repository.claims.map((claim) => claim.verdict)).toEqual(['confirm', 'undo', 'reject', 'undo'])
    expect(foldClaims(repository.claims, KEY)).toEqual({ verdict: 'none' })
    expect(view.impressions.map((impression) => impression.state)).toEqual(['unverified'])
    expect(view.setAside).toEqual([])
  })

  it('Given reject, confirm, then undo, should fold to none rather than back to rejected', async () => {
    const { repository, post } = setup()

    await post('reject')
    await post('confirm')
    const view = await post('undo')

    expect(foldClaims(repository.claims, KEY)).toEqual({ verdict: 'none' })
    expect(view.impressions.map((impression) => impression.state)).toEqual(['unverified'])
    expect(view.setAside).toEqual([])
  })

  it('Given confirm then reject then Bring it back, should give an unverified impression, not a confirmed one', async () => {
    const { post } = setup()

    await post('confirm')
    const rejected = await post('reject')
    const restored = await post('undo')

    expect(rejected.impressions).toEqual([])
    expect(rejected.setAside).toHaveLength(1)
    expect(restored.impressions[0]?.state).toBe('unverified')
  })

  it('Given a changed answer, should order the replacing undo strictly before the new verdict', async () => {
    const { repository, post } = setup()

    await post('confirm')
    await post('reject')

    const times = repository.claims.map((claim) => Date.parse(claim.at))
    expect(times).toEqual([...times].sort((a, b) => a - b))
    expect(new Set(times).size).toBe(times.length)
  })

  it('Given confirm, reject, then confirm again, should fold to confirmed and show it confirmed', async () => {
    const { repository, post } = setup()

    await post('confirm')
    await post('reject')
    const view = await post('confirm')

    expect(foldClaims(repository.claims, KEY)).toMatchObject({ verdict: 'confirm' })
    expect(view.impressions.map((impression) => impression.state)).toEqual(['confirmed'])
    expect(view.setAside).toEqual([])
  })

  it('Given a key the user has no record of, should answer 404 and append nothing', async () => {
    const { repository, post } = setup()

    await expect(post('confirm', 'shift:unknown:higher')).rejects.toMatchObject({ statusCode: 404 })
    expect(repository.claims).toEqual([])
  })

  it('Given a localDay out of range, should answer 400 before touching anything', async () => {
    const { repository, post } = setup()

    await expect(post('confirm', KEY, '2030-01-01')).rejects.toMatchObject({ statusCode: 400 })
    expect(repository.claims).toEqual([])
  })

  it('Given several answers, should mint a unique claim id for each', async () => {
    const { repository, post } = setup()

    await post('confirm')
    await post('undo')
    await post('reject')

    const ids = repository.claims.map((claim) => claim.id)
    expect(new Set(ids).size).toBe(3)
  })

  it('Given a stored record whose standing already matches, should not rewrite it', async () => {
    const settled = applyClaims(hypothesis(), [claimOf('confirm', 1)])
    const repository = new FakeAwarenessRepository([settled], [])
    const post = new PostAwarenessClaimUseCase({
      repository,
      states: new FakeAwarenessStates(),
      ...consentedOn(),
      loadEvidenceEntries: vi.fn(async () => []),
      now: () => NOW,
    })
    repository.claims = [claimOf('confirm', 1)]

    await post.execute('user-1', { key: KEY, verdict: 'confirm' }, TODAY)

    expect(repository.saved).toEqual([])
  })

  it('Given two records for one key, should re-score the newest only', async () => {
    const older = hypothesis({ id: 'old@x', recordedAt: isoDaysBefore(60), expiredAt: isoDaysBefore(40) })
    const newer = hypothesis({ id: 'new@x', recordedAt: isoDaysBefore(20) })
    const repository = new FakeAwarenessRepository([older, newer])
    const post = new PostAwarenessClaimUseCase({
      repository,
      states: new FakeAwarenessStates(),
      ...consentedOn(),
      loadEvidenceEntries: vi.fn(async () => []),
      now: () => NOW,
    })

    await post.execute('user-1', { key: KEY, verdict: 'confirm' }, TODAY)

    expect(repository.saved[0]?.upserted.map((record) => record.id)).toEqual(['new@x'])
  })

  it('Given the response, should carry the Echoes pick for the day', async () => {
    const { post } = setup()

    const view = await post('confirm')

    expect(view.echoes).toBeNull()
  })

  describe('with a frozen clock', () => {
    const frozen = (claims: HypothesisClaim[] = []) => {
      const repository = new FakeAwarenessRepository([hypothesis()], claims)
      const deps: AwarenessViewDeps = {
        repository,
        states: new FakeAwarenessStates(),
        ...consentedOn(),
        loadEvidenceEntries: vi.fn(async () => [
          { id: 'e1', day: '2026-10-04' },
          { id: 'e2', day: '2026-10-05' },
        ]),
        now: () => NOW,
      }
      const post = (verdict: HypothesisClaim['verdict']) =>
        new PostAwarenessClaimUseCase(deps).execute('user-1', { key: KEY, verdict }, TODAY)
      return { repository, post }
    }

    it.each(['confirm', 'reject'] as const)('Given %s then undo in the same millisecond, should fold to unverified', async (verdict) => {
      const { repository, post } = frozen()

      await post(verdict)
      const view = await post('undo')

      const times = repository.claims.map((claim) => Date.parse(claim.at))
      expect(times[1]).toBe(times[0]! + 1)
      expect(view.impressions.map((impression) => impression.state)).toEqual(['unverified'])
      expect(view.setAside).toEqual([])
    })

    it('Given a stored claim with a future or unparseable time, should stay strictly after the parseable latest', async () => {
      const future: HypothesisClaim = { ...claimOf('confirm', 0), at: new Date(NOW.getTime() + 5000).toISOString() }
      const broken: HypothesisClaim = { ...claimOf('reject', 1, 'broken'), at: 'not-a-date' }
      const { repository, post } = frozen([broken, future])

      await post('undo')

      expect(Date.parse(repository.claims[2]!.at)).toBe(NOW.getTime() + 5001)
    })
  })
})
