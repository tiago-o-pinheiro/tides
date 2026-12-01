import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { clearQueryStore } from '@tides/react-kit'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  platformHasEssays: true,
  language: 'en',
  userId: 'u1' as string | null,
  disk: null as { userId: string; locale: string; essays: unknown[] } | null,
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('@tides/ui', () => ({ usePlatformFeature: () => mocks.platformHasEssays }))
vi.mock('../../../language', () => ({ useLanguage: () => ({ language: mocks.language }) }))
vi.mock('../../../../core/services/auth', () => ({
  apiClient: { get: mocks.get },
  useAuth: () => ({ user: mocks.userId === null ? null : { id: mocks.userId } }),
}))
vi.mock('../../../../core/services/cache', () => ({
  essayCatalogCache: {
    read: () => mocks.disk,
    write: (value: typeof mocks.disk) => {
      mocks.disk = value
    },
  },
  essayStatesCache: { read: () => null, write: () => {} },
}))

import { useEssays } from './use-essays'

const essay = (id: string): Models.Essay => ({ id, tags: ['general'], title: id, body: `${id}.` })

const flush = () => act(async () => {})

const harness = () => {
  let view: ReturnType<typeof useEssays> | null = null
  const Probe = () => {
    view = useEssays()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return () => view!
}

describe('[useEssays]', () => {
  beforeEach(() => {
    clearQueryStore()
    mocks.get.mockReset()
    mocks.platformHasEssays = true
    mocks.language = 'en'
    mocks.userId = 'u1'
    mocks.disk = null
  })

  it('Given the platform has no essays, should not even ask the server', async () => {
    mocks.platformHasEssays = false

    const read = harness()
    await flush()

    expect(mocks.get).not.toHaveBeenCalled()
    expect(read().essays).toEqual([])
    expect(read().isResolved).toBe(false)
  })

  it('Given nobody is signed in, should not ask the server', async () => {
    mocks.userId = null

    harness()
    await flush()

    expect(mocks.get).not.toHaveBeenCalled()
  })

  it('Given the active language, should ask for exactly that locale', async () => {
    mocks.language = 'pt-br'
    mocks.get.mockResolvedValue({ essays: [essay('a')] })

    const read = harness()
    await flush()

    expect(mocks.get).toHaveBeenCalledWith('/essays', { params: { locale: 'pt-br' } })
    expect(read().essays.map((entry) => entry.id)).toEqual(['a'])
    expect(read().isResolved).toBe(true)
  })

  it('Given a fetch that lands, should keep a copy for the next cold start', async () => {
    mocks.get.mockResolvedValue({ essays: [essay('a')] })

    harness()
    await flush()

    expect(mocks.disk).toEqual({ userId: 'u1', locale: 'en', essays: [essay('a')] })
  })

  it('Given the server cannot be reached, should read the copy kept for this locale', async () => {
    mocks.disk = { userId: 'u1', locale: 'en', essays: [essay('kept')] }
    mocks.get.mockRejectedValue(new Error('offline'))

    const read = harness()
    await flush()

    expect(read().essays.map((entry) => entry.id)).toEqual(['kept'])
    expect(read().isResolved).toBe(true)
  })

  it('Given a copy kept in another locale, should not serve it', async () => {
    mocks.language = 'es'
    mocks.disk = { userId: 'u1', locale: 'en', essays: [essay('english-only')] }
    mocks.get.mockRejectedValue(new Error('offline'))

    const read = harness()
    await flush()

    expect(read().essays).toEqual([])
    expect(read().isResolved).toBe(false)
  })

  it('Given a copy kept for another account, should not serve it', async () => {
    mocks.disk = { userId: 'someone-else', locale: 'en', essays: [essay('theirs')] }
    mocks.get.mockRejectedValue(new Error('offline'))

    const read = harness()
    await flush()

    expect(read().essays).toEqual([])
  })
})
