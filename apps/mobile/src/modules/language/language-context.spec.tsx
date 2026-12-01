import { describe, expect, it, vi, beforeEach } from 'vitest'
import { createElement, useSyncExternalStore } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { type PatchMeOutcome } from '../../core/services/outbox'

type FakeAuthState = {
  status: 'loading' | 'authed' | 'authed-pending' | 'guest'
  user: Models.User | null
  lastAuthError: string | null
}

const mocks = vi.hoisted(() => {
  const listeners = new Set<() => void>()
  let state: FakeAuthState = { status: 'guest', user: null, lastAuthError: null }
  return {
    patchMeOptimistic: vi.fn<(body: unknown) => Promise<PatchMeOutcome>>(),
    getPersistedLanguage: vi.fn<() => Promise<string | null>>(async () => null),
    setPersistedLanguage: vi.fn<(next: string) => Promise<void>>(async () => {}),
    listeners,
    getAuthState: () => state,
    setAuthState: (next: FakeAuthState) => {
      state = next
      for (const listener of listeners) listener()
    },
  }
})

vi.mock('../../core/services/outbox', () => ({
  patchMeOptimistic: mocks.patchMeOptimistic,
}))

vi.mock('./pick-locale', () => ({
  pickLocale: () => 'en',
}))

vi.mock('./language-storage', () => ({
  getPersistedLanguage: mocks.getPersistedLanguage,
  setPersistedLanguage: mocks.setPersistedLanguage,
}))

vi.mock('../../core/services/cache', () => ({
  setPersistedCacheLocale: () => {},
}))

vi.mock('../../core/services/auth', () => ({
  authStore: {
    getState: () => mocks.getAuthState(),
    subscribe: (listener: () => void) => {
      mocks.listeners.add(listener)
      return () => mocks.listeners.delete(listener)
    },
    setAuthed: (user: Models.User) =>
      mocks.setAuthState({ status: 'authed', user, lastAuthError: null }),
    setGuest: () => mocks.setAuthState({ status: 'guest', user: null, lastAuthError: null }),
  },
  useAuth: () =>
    useSyncExternalStore(
      (listener: () => void) => {
        mocks.listeners.add(listener)
        return () => mocks.listeners.delete(listener)
      },
      () => mocks.getAuthState(),
    ),
}))

import { authStore } from '../../core/services/auth'
import { LanguageProvider, useLanguageContext } from './language-context'

const baseUser: Models.User = {
  id: 'user-1',
  email: 'someone@example.com',
  language: 'en',
  theme: 'dark',
  createdAt: '2026-01-01T00:00:00.000Z',
  locationLabel: null,
  locationLat: null,
  locationLng: null,
  birthDate: null,
  birthTime: null,
  birthPlace: null,
  birthPlaceLat: null,
  birthPlaceLng: null,
  name: null,
  onboardedAt: null,
  natalChart: null,
  aiReflectionsEnabled: true,
  resurfacingEnabled: true,
  astrologyEnabled: true,
  isPremium: false,
  trialEndsAt: null,
  paywallEnabled: true,
  questionsEnabled: false,
  entryCount: 0,
  reflectionLens: 'gestalt',
}

let captured: ReturnType<typeof useLanguageContext> | undefined

const Probe = () => {
  captured = useLanguageContext()
  return null
}

const renderProvider = (): TestRenderer.ReactTestRenderer =>
  TestRenderer.create(createElement(LanguageProvider, null, createElement(Probe)))

describe('[LanguageProvider]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    authStore.setGuest()
    captured = undefined
  })

  it('Given an authed user with a retired Catalan language, should expose Spanish', () => {
    authStore.setAuthed({ ...baseUser, language: 'ca' })

    act(() => {
      renderProvider()
    })

    expect(captured?.language).toBe('es')
  })

  it('Given setLanguage resolves ok, should report true and keep the chosen language displayed', async () => {
    authStore.setAuthed({ ...baseUser, language: 'en' })
    mocks.patchMeOptimistic.mockResolvedValue({
      status: 'ok',
      user: { ...baseUser, language: 'pt-br' },
    })

    act(() => {
      renderProvider()
    })

    let result: boolean | undefined
    await act(async () => {
      result = await captured?.setLanguage('pt-br')
    })

    expect(result).toBe(true)
    expect(captured?.language).toBe('pt-br')
  })

  it('Given a network failure queues the write, should report true (durable) and keep the chosen language displayed', async () => {
    authStore.setAuthed({ ...baseUser, language: 'en' })
    mocks.patchMeOptimistic.mockResolvedValue({ status: 'queued' })

    act(() => {
      renderProvider()
    })

    let result: boolean | undefined
    await act(async () => {
      result = await captured?.setLanguage('pt-br')
    })

    expect(result).toBe(true)
    expect(captured?.language).toBe('pt-br')
  })

  it('Given a genuine (non-network) failure, should report false and revert the optimistic UI language back to what it was', async () => {
    authStore.setAuthed({ ...baseUser, language: 'en' })
    mocks.patchMeOptimistic.mockResolvedValue({ status: 'failed', error: new Error('boom') })

    act(() => {
      renderProvider()
    })

    let result: boolean | undefined
    await act(async () => {
      result = await captured?.setLanguage('pt-br')
    })

    expect(result).toBe(false)
    expect(captured?.language).toBe('en')
  })

  it('Given a genuine (non-network) failure, should persist the reverted language locally too, so the error and storage agree', async () => {
    authStore.setAuthed({ ...baseUser, language: 'en' })
    mocks.patchMeOptimistic.mockResolvedValue({ status: 'failed', error: new Error('boom') })

    act(() => {
      renderProvider()
    })

    await act(async () => {
      await captured?.setLanguage('pt-br')
    })

    expect(mocks.setPersistedLanguage).toHaveBeenLastCalledWith('en')
  })

  it('Given the outbox replay reconciles auth.user after a queued write, should self-correct the display without waiting for a user-id change', async () => {
    authStore.setAuthed({ ...baseUser, language: 'en' })
    mocks.patchMeOptimistic.mockResolvedValue({ status: 'queued' })

    act(() => {
      renderProvider()
    })

    await act(async () => {
      await captured?.setLanguage('pt-br')
    })
    expect(captured?.language).toBe('pt-br')

    act(() => {
      authStore.setAuthed({ ...baseUser, language: 'pt-br' })
    })

    expect(captured?.language).toBe('pt-br')
  })

  it('Given an in-flight setLanguage write, should not snap the display back to a stale auth.user update from an unrelated patch', async () => {
    authStore.setAuthed({ ...baseUser, language: 'en' })
    let resolvePatch: (outcome: PatchMeOutcome) => void = () => {}
    mocks.patchMeOptimistic.mockImplementation(
      () => new Promise<PatchMeOutcome>((resolve) => {
        resolvePatch = resolve
      }),
    )

    act(() => {
      renderProvider()
    })

    let pendingResult: Promise<boolean> | undefined
    act(() => {
      pendingResult = captured?.setLanguage('pt-br')
    })
    expect(captured?.language).toBe('pt-br')

    act(() => {
      authStore.setAuthed({ ...baseUser, language: 'en' })
    })
    expect(captured?.language).toBe('pt-br')

    await act(async () => {
      resolvePatch({ status: 'ok', user: { ...baseUser, language: 'pt-br' } })
      await pendingResult
    })

    expect(captured?.language).toBe('pt-br')
  })

  it('Given a persisted language from a prior offline switch, on cold start should show it over a stale auth fetch until the fetch catches up', async () => {
    authStore.setAuthed({ ...baseUser, language: 'en' })

    await act(async () => {
      renderProvider()
    })


    act(() => {
      authStore.setAuthed({ ...baseUser, language: 'en' })
    })


    act(() => {
      authStore.setAuthed({ ...baseUser, language: 'pt-br' })
    })
    expect(captured?.language).toBe('pt-br')
  })

  it('Given setLanguage resolves ok, should persist the chosen language locally', async () => {
    authStore.setAuthed({ ...baseUser, language: 'en' })
    mocks.patchMeOptimistic.mockResolvedValue({
      status: 'ok',
      user: { ...baseUser, language: 'pt-br' },
    })

    act(() => {
      renderProvider()
    })

    await act(async () => {
      await captured?.setLanguage('pt-br')
    })

    expect(mocks.setPersistedLanguage).toHaveBeenCalledWith('pt-br')
  })
})
