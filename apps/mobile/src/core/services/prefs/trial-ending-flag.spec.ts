import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  isAvailableAsync: vi.fn(async () => true),
  getItemAsync: vi.fn(async (_key: string): Promise<string | null> => null),
  setItemAsync: vi.fn(async (_key: string, _value: string) => {}),
  deleteItemAsync: vi.fn(async (_key: string) => {}),
}))

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: mocks.isAvailableAsync,
  getItemAsync: mocks.getItemAsync,
  setItemAsync: mocks.setItemAsync,
  deleteItemAsync: mocks.deleteItemAsync,
}))

// The one literal every existing lapsed user's storage already holds. If this
// spec goes red, the moment is about to be re-shown to all of them.
const INHERITED_SECURE_STORE_KEY = 'tides.trialLapseNoteShown'

const loadModule = async () => {
  vi.resetModules()
  return import('./trial-ending-flag')
}

describe('[trial-ending-flag] the inherited SecureStore key', () => {
  beforeEach(() => {
    mocks.isAvailableAsync.mockClear().mockResolvedValue(true)
    mocks.getItemAsync.mockClear().mockResolvedValue(null)
    mocks.setItemAsync.mockClear()
    mocks.deleteItemAsync.mockClear()
  })

  it('Given a prime, should read the key the retired lapse note wrote', async () => {
    const { primeTrialEndingFlag } = await loadModule()

    await primeTrialEndingFlag()

    expect(mocks.getItemAsync).toHaveBeenCalledWith(INHERITED_SECURE_STORE_KEY)
  })

  it('Given the moment is marked shown, should write to that same key', async () => {
    const { markTrialEndingShown } = await loadModule()

    await markTrialEndingShown()

    expect(mocks.setItemAsync).toHaveBeenCalledWith(INHERITED_SECURE_STORE_KEY, 'true')
  })

  it('Given a reset, should delete that same key', async () => {
    const { resetTrialEndingFlag } = await loadModule()

    await resetTrialEndingFlag()

    expect(mocks.deleteItemAsync).toHaveBeenCalledWith(INHERITED_SECURE_STORE_KEY)
  })
})

describe('[trial-ending-flag] the one-shot', () => {
  beforeEach(() => {
    mocks.isAvailableAsync.mockClear().mockResolvedValue(true)
    mocks.getItemAsync.mockClear().mockResolvedValue(null)
    mocks.setItemAsync.mockClear()
    mocks.deleteItemAsync.mockClear()
  })

  it('Given storage already holds true, should report shown after priming', async () => {
    mocks.getItemAsync.mockResolvedValue('true')
    const { primeTrialEndingFlag, hasTrialEndingShown } = await loadModule()

    expect(hasTrialEndingShown()).toBe(false)
    await primeTrialEndingFlag()

    expect(hasTrialEndingShown()).toBe(true)
  })

  it('Given the moment is marked shown twice, should write once', async () => {
    const { markTrialEndingShown, hasTrialEndingShown } = await loadModule()

    await markTrialEndingShown()
    await markTrialEndingShown()

    expect(hasTrialEndingShown()).toBe(true)
    expect(mocks.setItemAsync).toHaveBeenCalledTimes(1)
  })
})
