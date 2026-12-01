import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { clearQueryStore } from '@tides/react-kit'
import { type EssayTag, type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  get: vi.fn(),
  fieldBlob: null as unknown,
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('../../../../core/services/auth', () => ({
  apiClient: { get: (...args: unknown[]) => mocks.get(...args) },
  useAuth: () => ({ user: { id: 'u1', locationLat: null } }),
}))
vi.mock('../../../../core/services/cache', () => ({
  affectFieldCache: {
    read: () => mocks.fieldBlob,
    write: (value: unknown) => {
      mocks.fieldBlob = value
    },
    isHydrated: () => true,
    whenHydrated: async () => {},
  },
}))
vi.mock('../../lib/anchor-session', () => ({ readAnchorSession: () => ({ read: null }) }))
vi.mock('./use-essays', () => ({
  useEssays: () => ({ essays: ESSAYS, isResolved: true }),
}))
vi.mock('./use-essay-states', () => ({
  useEssayStates: () => ({ states: [], isResolved: true }),
}))

import { useEssayCards } from './use-essay-cards'

const essay = (id: string, ...tags: EssayTag[]): Models.Essay => ({
  id,
  tags,
  title: id,
  body: `${id}.`,
})

const ESSAYS = [essay('general-one', 'general'), essay('sad-one', 'mood:sad')]

const sadField = (): Models.AffectField => ({
  entries: Array.from({ length: 8 }, (_, index) => ({
    id: `e${index}`,
    capturedAt: new Date(2026, 8, 1 + index, 9).toISOString(),
    intensity: 3,
    moodSlot: 4,
  })),
  truncated: false,
})

const flush = () =>
  act(async () => {
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
  })

const visiblePlatesAcrossRenders = async (): Promise<(string | null)[]> => {
  const committed: (string | null)[] = []
  const Probe = () => {
    const cards = useEssayCards(false)
    committed.push(cards.isReady ? (cards.plate?.id ?? 'none') : null)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  await flush()
  await flush()
  return committed
}

describe('[useEssayCards] first paint without an affect cache', () => {
  beforeEach(() => {
    clearQueryStore()
    mocks.get.mockReset()
    mocks.fieldBlob = null
  })

  it('Given a reader led by one mood and no cached field, should never show a plate other than the final one', async () => {
    mocks.get.mockResolvedValue(sadField())

    const committed = await visiblePlatesAcrossRenders()
    const shown = committed.filter((plate) => plate !== null)

    expect(shown.length).toBeGreaterThan(0)
    expect(new Set(shown)).toEqual(new Set(['sad-one']))
  })

  it('Given the field cannot be fetched, should settle on a general plate instead of waiting forever', async () => {
    mocks.get.mockRejectedValue(new Error('offline'))

    const committed = await visiblePlatesAcrossRenders()

    expect(committed.at(-1)).toBe('general-one')
  })
})
