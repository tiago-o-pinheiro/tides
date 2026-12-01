import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { clearQueryStore } from '@tides/react-kit'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  platformHasEssays: true,
  userId: 'u1' as string | null,
  disk: null as { userId: string; states: unknown[] } | null,
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('@tides/ui', () => ({ usePlatformFeature: () => mocks.platformHasEssays }))
vi.mock('../../../../core/services/auth', () => ({
  apiClient: { get: mocks.get },
  useAuth: () => ({ user: mocks.userId === null ? null : { id: mocks.userId } }),
}))
vi.mock('../../../../core/services/cache', () => ({
  essayStatesCache: {
    read: () => mocks.disk,
    write: (value: typeof mocks.disk) => {
      mocks.disk = value
    },
  },
  essayCatalogCache: { read: () => null, write: () => {} },
}))

import { useEssayStates } from './use-essay-states'

const PINNED: Models.EssayState = {
  essayId: 'a',
  pinnedAt: '2026-10-01T10:00:00.000Z',
  dismissedAt: null,
  releasedAt: null,
}

const flush = () => act(async () => {})

const harness = () => {
  let view: ReturnType<typeof useEssayStates> | null = null
  const Probe = () => {
    view = useEssayStates()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return () => view!
}

describe('[useEssayStates]', () => {
  beforeEach(() => {
    clearQueryStore()
    mocks.get.mockReset()
    mocks.platformHasEssays = true
    mocks.userId = 'u1'
    mocks.disk = null
  })

  it('Given the platform has no essays, should not ask the server for pins', async () => {
    mocks.platformHasEssays = false

    const read = harness()
    await flush()

    expect(mocks.get).not.toHaveBeenCalled()
    expect(read().isResolved).toBe(false)
  })

  it('Given the server answers, should hold its states and persist them', async () => {
    mocks.get.mockResolvedValue({ states: [PINNED] })

    const read = harness()
    await flush()

    expect(mocks.get).toHaveBeenCalledWith('/essays/state')
    expect(read().states).toEqual([PINNED])
    expect(read().isResolved).toBe(true)
    expect(mocks.disk).toEqual({ userId: 'u1', states: [PINNED] })
  })

  it('Given an empty answer, should resolve with nothing kept rather than stay unknown', async () => {
    mocks.get.mockResolvedValue({ states: [] })

    const read = harness()
    await flush()

    expect(read().isResolved).toBe(true)
    expect(read().states).toEqual([])
  })

  it('Given the server cannot be reached and nothing is kept on the device, should stay unresolved', async () => {
    mocks.get.mockRejectedValue(new Error('offline'))

    const read = harness()
    await flush()

    expect(read().isResolved).toBe(false)
  })

  it('Given the server cannot be reached but the device remembers, should read the remembered states', async () => {
    mocks.disk = { userId: 'u1', states: [PINNED] }
    mocks.get.mockRejectedValue(new Error('offline'))

    const read = harness()
    await flush()

    expect(read().states).toEqual([PINNED])
    expect(read().isResolved).toBe(true)
  })

  it('Given states remembered for another account, should not read them', async () => {
    mocks.disk = { userId: 'someone-else', states: [PINNED] }
    mocks.get.mockRejectedValue(new Error('offline'))

    const read = harness()
    await flush()

    expect(read().states).toEqual([])
    expect(read().isResolved).toBe(false)
  })
})
