import { beforeEach, describe, expect, it } from 'vitest'
import { clearQueryStore, getQueryData, queryStore, seedQueryData } from './query-store'

describe('[queryStore.seed] a cache seed must never orphan an already in-flight fetch', () => {
  beforeEach(() => {
    clearQueryStore()
  })

  it('Given no fetch has started, when seeded, should surface the seed as success', () => {
    seedQueryData(['room'], 'cached')

    expect(getQueryData(['room'])).toBe('cached')
    expect(queryStore.getState(['room']).status).toBe('success')
  })

  it('Given a fetch is in flight, when seeded, should patch the preview without flipping status', () => {
    void queryStore.fetch(['room'], () => new Promise(() => {}))

    seedQueryData(['room'], 'cached')

    expect(queryStore.getState(['room']).status).toBe('loading')
    expect(getQueryData(['room'])).toBe('cached')
  })

  it('Given a seed lands mid-flight, when the fetch resolves afterwards, should apply the fresh answer rather than discard it', async () => {
    let resolveFetch: (value: string) => void = () => {}
    const pending = queryStore.fetch(['room'], () => new Promise((resolve) => {
      resolveFetch = resolve
    }))

    seedQueryData(['room'], 'cached')
    resolveFetch('fresh')
    await pending

    expect(getQueryData(['room'])).toBe('fresh')
    expect(queryStore.getState(['room']).status).toBe('success')
  })

  it('Given a seed lands mid-flight, when the fetch rejects afterwards, should not resurrect success from an error', async () => {
    let rejectFetch: (error: Error) => void = () => {}
    const pending = queryStore.fetch(['room'], () => new Promise((_resolve, reject) => {
      rejectFetch = reject
    }))

    seedQueryData(['room'], 'cached')
    rejectFetch(new Error('offline'))
    await pending

    expect(queryStore.getState(['room']).status).toBe('error')
    expect(getQueryData(['room'])).toBe('cached')
  })
})
