import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HttpError } from '@tides/http-client'
import { Models } from '@tides/models'


vi.stubGlobal('__DEV__', false)

const mocks = vi.hoisted(() => {
  const store = new Map<string, string>()
  const secureStore = new Map<string, string>()
  return {
    store,
    secureStore,
    getItem: vi.fn(async (key: string) => store.get(key) ?? null),
    setItem: vi.fn(async (key: string, value: string) => {
      store.set(key, value)
    }),
    removeItem: vi.fn(async (key: string) => {
      store.delete(key)
    }),
    isAvailableAsync: vi.fn(async () => true),
    getItemAsync: vi.fn(async (key: string) => secureStore.get(key) ?? null),
    setItemAsync: vi.fn(async (key: string, value: string) => {
      secureStore.set(key, value)
    }),
    deleteItemAsync: vi.fn(async (key: string) => {
      secureStore.delete(key)
    }),
    getRandomBytesAsync: vi.fn(async (byteCount: number) => {
      const bytes = new Uint8Array(byteCount)
      for (let index = 0; index < byteCount; index += 1) {
        bytes[index] = (index + 1) % 256
      }
      return bytes
    }),
    patch: vi.fn(),
    setAuthed: vi.fn(),
    getAuthState: vi.fn(
      (): { user: Models.User | null } => ({ user: { id: 'u1', language: 'en' } as Models.User }),
    ),
    writeUserCache: vi.fn(),
  }
})

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: mocks.getItem,
    setItem: mocks.setItem,
    removeItem: mocks.removeItem,
  },
}))

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: mocks.isAvailableAsync,
  getItemAsync: mocks.getItemAsync,
  setItemAsync: mocks.setItemAsync,
  deleteItemAsync: mocks.deleteItemAsync,
}))

vi.mock('expo-crypto', () => ({
  getRandomBytesAsync: mocks.getRandomBytesAsync,
}))

vi.mock('../auth', () => ({
  apiClient: {
    patch: (...args: unknown[]) => mocks.patch(...args),
  },
  authStore: {
    setAuthed: mocks.setAuthed,
    getState: () => mocks.getAuthState(),
  },
  writeUserCache: mocks.writeUserCache,
}))

type StoreModule = typeof import('./outbox-store')
type PatchModule = typeof import('./patch-me-optimistic')

const load = async (): Promise<{ store: StoreModule; patchMe: PatchModule }> => {
  vi.resetModules()
  const store = await import('./outbox-store')
  const patchMe = await import('./patch-me-optimistic')
  return { store, patchMe }
}

const networkError = () =>
  new HttpError({ code: 'NETWORK_ERROR', message: "Couldn't reach Tides.", status: 0 })

const validationError = () =>
  new HttpError({ code: 'VALIDATION_ERROR', message: 'bad', status: 400 })

const conflictError = () =>
  new HttpError({ code: 'BIRTH_DATA_LOCKED', message: 'locked', status: 409 })

describe('[patchMeOptimistic]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    mocks.getAuthState.mockReturnValue({ user: { id: 'u1', language: 'en' } as Models.User })
  })

  it('Given the patch succeeds, should update the auth store, write the user cache and report ok', async () => {
    const { patchMe } = await load()
    const updated = { id: 'u1', language: 'pt-br' } as Models.User
    mocks.patch.mockResolvedValue(updated)

    const outcome = await patchMe.patchMeOptimistic({ language: 'pt-br' })

    expect(outcome).toEqual({ status: 'ok', user: updated })
    expect(mocks.setAuthed).toHaveBeenCalledWith(updated)
    expect(mocks.writeUserCache).toHaveBeenCalledWith(updated)
  })

  it('Given a network failure, should enqueue a profile-patch outbox item, apply it locally and report queued', async () => {
    const { store, patchMe } = await load()
    mocks.patch.mockRejectedValue(networkError())

    const outcome = await patchMe.patchMeOptimistic({ language: 'pt-br' })

    expect(outcome).toEqual({ status: 'queued' })
    const queued = store.outboxStore.all()
    expect(queued).toHaveLength(1)
    expect(queued[0]).toMatchObject({
      userId: 'u1',
      kind: 'profile-patch',
      payload: { language: 'pt-br' },
    })
    expect(mocks.setAuthed).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'u1', language: 'pt-br' }),
    )
    expect(mocks.writeUserCache).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'u1', language: 'pt-br' }),
    )
  })

  it('Given a live fix as the profile location, should send it, and the birthplace, on the outbound grid', async () => {
    const { patchMe } = await load()
    mocks.patch.mockResolvedValue({ id: 'u1' } as Models.User)

    await patchMe.patchMeOptimistic({
      locationLabel: 'Cornellà de Llobregat',
      locationLat: 41.356312,
      locationLng: 2.074891,
      birthPlaceLat: 41.387412,
      birthPlaceLng: 2.168612,
    })

    expect(mocks.patch).toHaveBeenCalledWith('/me', {
      locationLabel: 'Cornellà de Llobregat',
      locationLat: 41.37,
      locationLng: 2.07,
      birthPlaceLat: 41.4,
      birthPlaceLng: 2.16,
    })
  })

  it('Given a network failure, should queue and apply the location on the outbound grid, never the raw fix', async () => {
    const { store, patchMe } = await load()
    mocks.patch.mockRejectedValue(networkError())

    await patchMe.patchMeOptimistic({ locationLat: 41.356312, locationLng: 2.074891 })

    expect(store.outboxStore.all()[0]).toMatchObject({
      payload: { locationLat: 41.37, locationLng: 2.07 },
    })
    expect(mocks.writeUserCache).toHaveBeenCalledWith(
      expect.objectContaining({ locationLat: 41.37, locationLng: 2.07 }),
    )
  })

  it('Given no authed user during a network failure, should not enqueue anything', async () => {
    const { store, patchMe } = await load()
    mocks.getAuthState.mockReturnValue({ user: null })
    mocks.patch.mockRejectedValue(networkError())

    const outcome = await patchMe.patchMeOptimistic({ language: 'pt-br' })

    expect(outcome).toEqual({ status: 'queued' })
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given a validation failure, should not enqueue, not apply locally, and report failed', async () => {
    const { store, patchMe } = await load()
    mocks.patch.mockRejectedValue(validationError())

    const outcome = await patchMe.patchMeOptimistic({ name: 'Ana' })

    expect(outcome.status).toBe('failed')
    expect(store.outboxStore.all()).toEqual([])
    expect(mocks.setAuthed).not.toHaveBeenCalled()
  })

  it('Given a business-rule conflict (e.g. birth data locked), should report failed without queuing', async () => {
    const { store, patchMe } = await load()
    mocks.patch.mockRejectedValue(conflictError())

    const outcome = await patchMe.patchMeOptimistic({ birthDate: '1990-01-01' })

    expect(outcome.status).toBe('failed')
    expect(store.outboxStore.all()).toEqual([])
  })

  it('Given a network failure while completing onboarding, should keep onboardedAt set on the cached user instead of dropping it', async () => {
    const { patchMe } = await load()
    mocks.patch.mockRejectedValue(networkError())

    const outcome = await patchMe.patchMeOptimistic({ onboardedAt: true })

    expect(outcome).toEqual({ status: 'queued' })
    const stored = mocks.setAuthed.mock.calls.at(-1)![0] as Models.User
    expect(stored.onboardedAt).not.toBeNull()
    expect(typeof stored.onboardedAt).toBe('string')
    expect(mocks.writeUserCache).toHaveBeenCalledWith(stored)
  })

  it('Given the server sends back the boolean sentinel unmerged, should still never write a literal `true` into onboardedAt', async () => {
    const { patchMe } = await load()
    mocks.patch.mockRejectedValue(networkError())

    await patchMe.patchMeOptimistic({ onboardedAt: true, name: 'Ana' })

    const stored = mocks.setAuthed.mock.calls.at(-1)![0] as Models.User
    expect(stored.onboardedAt).not.toBe(true)
    expect(stored.name).toBe('Ana')
  })
})
