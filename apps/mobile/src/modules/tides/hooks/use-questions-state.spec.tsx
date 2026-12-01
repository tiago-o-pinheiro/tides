import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  userId: 'u1' as string | null,
  questionsEnabled: true,
  get: vi.fn(),
  queryCalls: [] as Array<{ queryKey: readonly string[]; enabled: boolean }>,
}))

vi.mock('../../../core/services/auth', () => ({
  apiClient: {
    get: (...args: unknown[]) => mocks.get(...args),
  },
  useAuth: () => ({
    user:
      mocks.userId === null
        ? null
        : { id: mocks.userId, questionsEnabled: mocks.questionsEnabled },
  }),
}))

// A hand-rolled store standing in for the real one, so the hook's own
// `enabled` handling is what is under test rather than react-kit's.
vi.mock('@tides/react-kit', () => {
  const cache = new Map<string, unknown>()
  return {
    useQuery: <T,>(options: {
      queryKey: string[]
      enabled?: boolean
      queryFn: () => Promise<T>
    }) => {
      const enabled = options.enabled !== false
      mocks.queryCalls.push({ queryKey: options.queryKey, enabled })
      const key = options.queryKey.join(' ')
      const held = cache.get(key) as T | undefined
      if (enabled && held === undefined) {
        void options.queryFn().then((value) => cache.set(key, value))
      }
      return {
        data: held,
        error: null,
        isLoading: false,
        isSuccess: enabled && held !== undefined,
        isError: false,
        refetch: async () => {},
        invalidate: () => {},
      }
    },
    __cache: cache,
  }
})

import { useQuestionsState } from './use-questions-state'

type Observed = ReturnType<typeof useQuestionsState>

const held = (state: Partial<Models.QuestionsState> = {}): Models.QuestionsState => ({
  holdsAnswers: true,
  answeredItemCount: 5,
  respondedAt: '2026-08-31T08:00:00.000Z',
  consentStanding: 'granted',
  consentDecidedAt: '2026-08-30T08:00:00.000Z',
  consentVersion: 'consent:2',
  ...state,
})

const observe = async (): Promise<Observed> => {
  const seen: Observed[] = []
  const Probe = () => {
    seen.push(useQuestionsState())
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  await act(async () => {
    renderer = TestRenderer.create(createElement(Probe))
  })
  await act(async () => {
    renderer.update(createElement(Probe))
  })
  return seen[seen.length - 1] as Observed
}

beforeEach(async () => {
  vi.clearAllMocks()
  mocks.userId = 'u1'
  mocks.questionsEnabled = true
  mocks.queryCalls = []
  const kit = (await import('@tides/react-kit')) as unknown as { __cache: Map<string, unknown> }
  kit.__cache.clear()
})

describe('[useQuestionsState]', () => {
  it('Given the server holds a kept response, should report it, the one sanctioned number and when it was kept', async () => {
    mocks.get.mockResolvedValue(held({ answeredItemCount: 4 }))

    const state = await observe()

    expect(mocks.get).toHaveBeenCalledWith('/questions/state')
    expect(state).toEqual({
      holdsAnswers: true,
      answeredItemCount: 4,
      respondedAt: '2026-08-31T08:00:00.000Z',
      isResolved: true,
    })
  })

  it('Given the account has never answered, should report no held moment', async () => {
    mocks.get.mockResolvedValue(
      held({ holdsAnswers: false, answeredItemCount: 0, respondedAt: null }),
    )

    const state = await observe()

    expect(state).toEqual({
      holdsAnswers: false,
      answeredItemCount: 0,
      respondedAt: null,
      isResolved: true,
    })
  })

  it('Given a moment reported beside an absent set, should not let it read as freshly answered', async () => {
    mocks.get.mockResolvedValue(held({ holdsAnswers: false, answeredItemCount: 0 }))

    const state = await observe()

    expect(state.respondedAt).toBeNull()
  })

  it('Given no signed-in account, should ask nothing and resolve nothing', async () => {
    mocks.userId = null

    const state = await observe()

    expect(mocks.get).not.toHaveBeenCalled()
    expect(mocks.queryCalls.every((call) => call.enabled === false)).toBe(true)
    expect(state.isResolved).toBe(false)
    expect(state.respondedAt).toBeNull()
  })

  it('Given the query is keyed per account, should not read another account’s state', async () => {
    mocks.get.mockResolvedValue(held())
    await observe()

    mocks.userId = 'u2'
    mocks.get.mockResolvedValue(held({ holdsAnswers: false, answeredItemCount: 0 }))
    const state = await observe()

    expect(state.holdsAnswers).toBe(false)
    expect(state.answeredItemCount).toEqual(0)
  })

  it('Given the server reports the feature dark, should ask nothing and resolve nothing — the fetch is gated, not only the render', async () => {
    mocks.questionsEnabled = false
    mocks.get.mockResolvedValue(held())

    const state = await observe()

    expect(mocks.get).not.toHaveBeenCalled()
    expect(mocks.queryCalls.every((call) => call.enabled === false)).toBe(true)
    expect(state.isResolved).toBe(false)
    expect(state.holdsAnswers).toBe(false)
    expect(state.answeredItemCount).toBe(0)
  })

  it('Given a profile written before the flag existed, should read the absent value as dark rather than as lit', async () => {
    mocks.questionsEnabled = undefined as unknown as boolean
    mocks.get.mockResolvedValue(held())

    const state = await observe()

    expect(mocks.get).not.toHaveBeenCalled()
    expect(state.isResolved).toBe(false)
  })
})
