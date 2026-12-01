import { describe, expect, it } from 'vitest'
import { FakeAwarenessRetention, NOW } from '../awareness.fixtures'
import { PruneAwarenessUseCase } from './prune-awareness.use-case'

describe('[PruneAwarenessUseCase]', () => {
  it('Given any user, should prune closed records at the lookback start and then orphaned claims', async () => {
    const retention = new FakeAwarenessRetention()

    await new PruneAwarenessUseCase({ retention, now: () => NOW }).execute('user-1')

    expect(retention.pruned).toEqual([{ userId: 'user-1', cutoff: new Date('2026-04-21T12:00:00.000Z') }])
    expect(retention.orphanPrunes).toEqual(['user-1'])
  })

  it('Given any user, should never erase', async () => {
    const retention = new FakeAwarenessRetention()

    await new PruneAwarenessUseCase({ retention, now: () => NOW }).execute('user-1')

    expect(retention.erased).toEqual([])
  })
})
