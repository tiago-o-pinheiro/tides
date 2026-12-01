import { describe, expect, it, vi } from 'vitest'
import type { AwarenessEvent } from '@tides/awareness-engine'
import { FakeAwarenessRepository, FakeAwarenessStates, MS_PER_DAY, NOW, TODAY, consentedOnForRefresh } from '../awareness.fixtures'
import { RefreshAwarenessUseCase } from './refresh-awareness.use-case'

const HEAVIER_STORY: AwarenessEvent[] = Array.from({ length: 60 }, (_, index) => {
  const daysAgo = 59 - index
  const day = new Date(NOW.getTime() - daysAgo * MS_PER_DAY).toISOString().slice(0, 10)
  const heavy = daysAgo < 14
  const moodWeight = heavy ? 3 + (index % 2) : index % 2
  return {
    id: `entry-${index}`,
    at: `${day}T08:00:00.000Z`,
    kind: 'check-in',
    localDay: day,
    measures: { moodWeight },
    labels: { 'mood.word': [String(moodWeight)] },
  }
})

const run = (repository: FakeAwarenessRepository, states: FakeAwarenessStates) =>
  new RefreshAwarenessUseCase({
    repository,
    states,
    ...consentedOnForRefresh(),
    loadEvents: vi.fn(async () => ({ events: HEAVIER_STORY })),
    now: () => NOW,
  }).execute({ userId: 'user-1', localDay: TODAY })

describe('[RefreshAwarenessUseCase] against the real engine', () => {
  it('Given a month that turned heavier, should record a mood-weight shift and a heavier mood word', async () => {
    const repository = new FakeAwarenessRepository()
    await run(repository, new FakeAwarenessStates({}))

    const keys = repository.hypotheses.map((record) => record.key)
    expect(keys).toContain('shift:mood.weight:higher')
    expect(keys.some((key) => key.startsWith('label-shift:mood.word:'))).toBe(true)
    expect(keys.every((key) => !/^label-shift:mood\.word:[^0-4]/.test(key))).toBe(true)
  })

  it('Given the same day refreshed twice, should write nothing the second time', async () => {
    const repository = new FakeAwarenessRepository()
    const states = new FakeAwarenessStates({})
    await run(repository, states)
    const writesAfterFirst = repository.saved.length

    await run(repository, states)

    expect(writesAfterFirst).toBe(1)
    expect(repository.saved).toHaveLength(1)
  })

  it('Given the first run, should mark the association family as run today', async () => {
    const states = new FakeAwarenessStates({})
    await run(new FakeAwarenessRepository(), states)

    expect(states.record?.associationsRunDay).toBe(TODAY)
  })
})
