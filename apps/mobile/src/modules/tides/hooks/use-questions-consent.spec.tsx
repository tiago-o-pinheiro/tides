import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  userId: 'u1' as string | null,
  questionsEnabled: true,
  get: vi.fn(),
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

vi.mock('@tides/react-kit', () => {
  const cache = new Map<string, unknown>()
  return {
    useQuery: <T,>(options: {
      queryKey: string[]
      enabled?: boolean
      queryFn: () => Promise<T>
    }) => {
      const enabled = options.enabled !== false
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

import { useQuestionsConsent } from './use-questions-consent'

type Observed = ReturnType<typeof useQuestionsConsent>

const serverState = (
  state: Partial<Models.QuestionsState> = {},
): Models.QuestionsState => ({
  holdsAnswers: false,
  answeredItemCount: 0,
  respondedAt: null,
  consentStanding: 'granted',
  consentDecidedAt: '2026-08-30T08:00:00.000Z',
  consentVersion: 'consent:2',
  ...state,
})

const observe = async (): Promise<Observed> => {
  const seen: Observed[] = []
  const Probe = () => {
    seen.push(useQuestionsConsent())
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
  const kit = (await import('@tides/react-kit')) as unknown as {
    __cache: Map<string, unknown>
  }
  kit.__cache.clear()
})

describe('[useQuestionsConsent]', () => {
  it('Given a granted standing, should report it', async () => {
    mocks.get.mockResolvedValue(serverState())

    expect(await observe()).toEqual({ standing: 'granted', isResolved: true })
  })

  it('Given a recorded refusal, should report refused rather than never-asked', async () => {
    mocks.get.mockResolvedValue(serverState({ consentStanding: 'refused' }))

    expect(await observe()).toEqual({ standing: 'refused', isResolved: true })
  })

  it('Given no signed-in user, should report never-asked and never call the server', async () => {
    mocks.userId = null

    expect(await observe()).toEqual({ standing: 'never-asked', isResolved: false })
    expect(mocks.get).not.toHaveBeenCalled()
  })

  it('Given the server has not answered yet, should report never-asked — the unresolved default is the one a caller may act on least', async () => {
    mocks.get.mockReturnValue(new Promise(() => {}))

    expect(await observe()).toEqual({ standing: 'never-asked', isResolved: false })
  })

  it('Given the server reports the feature dark, should ask nothing and report never-asked — a dark server has no standing to report', async () => {
    mocks.questionsEnabled = false
    mocks.get.mockResolvedValue(serverState())

    const state = await observe()

    expect(mocks.get).not.toHaveBeenCalled()
    expect(state.isResolved).toBe(false)
    expect(state.standing).toBe('never-asked')
  })
})
