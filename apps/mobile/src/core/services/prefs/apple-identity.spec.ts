import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.stubGlobal('__DEV__', false)

const store = new Map<string, string>()

const mocks = vi.hoisted(() => ({
  isAvailableAsync: vi.fn<() => Promise<boolean>>(async () => true),
  getItemAsync: vi.fn<(key: string) => Promise<string | null>>(),
  setItemAsync: vi.fn<(key: string, value: string) => Promise<void>>(),
  deleteItemAsync: vi.fn<(key: string) => Promise<void>>(),
}))

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: mocks.isAvailableAsync,
  getItemAsync: mocks.getItemAsync,
  setItemAsync: mocks.setItemAsync,
  deleteItemAsync: mocks.deleteItemAsync,
}))

const APPLE_USER_ID_KEY = 'tides.appleUserId'
const APPLE_PENDING_NAME_KEY = 'tides.applePendingName'

const loadFreshModule = async () => {
  vi.resetModules()
  return import('./apple-identity')
}

describe('[apple-identity]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    store.clear()
    mocks.isAvailableAsync.mockResolvedValue(true)
    mocks.getItemAsync.mockImplementation(async (key) => store.get(key) ?? null)
    mocks.setItemAsync.mockImplementation(async (key, value) => {
      store.set(key, value)
    })
    mocks.deleteItemAsync.mockImplementation(async (key) => {
      store.delete(key)
    })
  })

  it('Given a name Apple handed over once, should read it back for the same Apple user', async () => {
    const { readPendingAppleName, writePendingAppleName } = await loadFreshModule()

    await writePendingAppleName({ appleUserId: 'apple-a', name: 'Montserrat Roig' })

    expect(await readPendingAppleName()).toEqual({
      appleUserId: 'apple-a',
      name: 'Montserrat Roig',
    })
  })

  it('Given nothing was ever parked, should read back null', async () => {
    const { readPendingAppleName } = await loadFreshModule()

    expect(await readPendingAppleName()).toBeNull()
  })

  it('Given a stored value that is not JSON, should read back null rather than throw', async () => {
    store.set(APPLE_PENDING_NAME_KEY, 'not-json-at-all{')
    const { readPendingAppleName } = await loadFreshModule()

    await expect(readPendingAppleName()).resolves.toBeNull()
  })

  it('Given stored JSON missing the fields we need, should read back null', async () => {
    const { readPendingAppleName } = await loadFreshModule()

    for (const stored of ['null', '"a string"', '{}', '{"appleUserId":"apple-a"}', '{"name":"Roig"}', '{"appleUserId":"","name":"Roig"}']) {
      store.set(APPLE_PENDING_NAME_KEY, stored)
      expect(await readPendingAppleName()).toBeNull()
    }
  })

  it('Given both keys are held, should clear the id and the pending name together', async () => {
    const { clearAppleIdentity, readAppleUserId, readPendingAppleName, writeAppleUserId, writePendingAppleName } =
      await loadFreshModule()

    await writeAppleUserId('apple-a')
    await writePendingAppleName({ appleUserId: 'apple-a', name: 'Montserrat Roig' })

    await clearAppleIdentity()

    expect(store.has(APPLE_USER_ID_KEY)).toBe(false)
    expect(store.has(APPLE_PENDING_NAME_KEY)).toBe(false)
    expect(await readAppleUserId()).toBeNull()
    expect(await readPendingAppleName()).toBeNull()
  })

  it('Given the pending name is released after a successful sign-in, should keep the Apple id', async () => {
    const { clearPendingAppleName, readAppleUserId, readPendingAppleName, writeAppleUserId, writePendingAppleName } =
      await loadFreshModule()

    await writeAppleUserId('apple-a')
    await writePendingAppleName({ appleUserId: 'apple-a', name: 'Montserrat Roig' })

    await clearPendingAppleName()

    expect(await readPendingAppleName()).toBeNull()
    expect(await readAppleUserId()).toBe('apple-a')
  })

  it('Given SecureStore is unavailable, should fall back to memory rather than lose the name mid-flow', async () => {
    mocks.isAvailableAsync.mockResolvedValue(false)
    const { readPendingAppleName, writePendingAppleName } = await loadFreshModule()

    await writePendingAppleName({ appleUserId: 'apple-a', name: 'Montserrat Roig' })

    expect(mocks.setItemAsync).not.toHaveBeenCalled()
    expect(await readPendingAppleName()).toEqual({
      appleUserId: 'apple-a',
      name: 'Montserrat Roig',
    })
  })
})
