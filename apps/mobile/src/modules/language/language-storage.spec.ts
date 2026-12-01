import { describe, expect, it, vi, beforeEach } from 'vitest'

const mocks = vi.hoisted(() => ({
  isAvailableAsync: vi.fn<() => Promise<boolean>>(async () => true),
  getItemAsync: vi.fn<(key: string) => Promise<string | null>>(async () => null),
  setItemAsync: vi.fn<(key: string, value: string) => Promise<void>>(async () => {}),
}))

vi.mock('expo-secure-store', () => ({
  isAvailableAsync: mocks.isAvailableAsync,
  getItemAsync: mocks.getItemAsync,
  setItemAsync: mocks.setItemAsync,
}))

describe('[language-storage]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.resetModules()
    mocks.isAvailableAsync.mockResolvedValue(true)
    mocks.getItemAsync.mockResolvedValue(null)
  })

  it('Given no persisted value, should return null', async () => {
    const { getPersistedLanguage } = await import('./language-storage')
    expect(await getPersistedLanguage()).toBeNull()
  })

  it('Given a persisted supported locale, should return it', async () => {
    mocks.getItemAsync.mockResolvedValue('pt-br')
    const { getPersistedLanguage } = await import('./language-storage')
    expect(await getPersistedLanguage()).toBe('pt-br')
  })

  it('Given a persisted retired Catalan locale, should return Spanish', async () => {
    mocks.getItemAsync.mockResolvedValue('ca-ES')
    const { getPersistedLanguage } = await import('./language-storage')
    expect(await getPersistedLanguage()).toBe('es')
  })

  it('Given a persisted value that is not a supported locale, should return null', async () => {
    mocks.getItemAsync.mockResolvedValue('fr')
    const { getPersistedLanguage } = await import('./language-storage')
    expect(await getPersistedLanguage()).toBeNull()
  })

  it('Given setPersistedLanguage is called, should write it to SecureStore', async () => {
    const { setPersistedLanguage } = await import('./language-storage')
    await setPersistedLanguage('pt-br')
    expect(mocks.setItemAsync).toHaveBeenCalledWith('tides.language', 'pt-br')
  })

  it('Given SecureStore is unavailable, should still round-trip via the in-memory fallback', async () => {
    mocks.isAvailableAsync.mockResolvedValue(false)
    const { getPersistedLanguage, setPersistedLanguage } = await import(
      './language-storage'
    )
    await setPersistedLanguage('es')
    expect(await getPersistedLanguage()).toBe('es')
  })
})
