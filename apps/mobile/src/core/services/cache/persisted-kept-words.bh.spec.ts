import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  storage: new Map<string, string>(),
  failWrites: false,
}))

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => mocks.storage.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      if (mocks.failWrites) throw new Error('disk full')
      mocks.storage.set(key, value)
    },
    removeItem: async (key: string) => {
      mocks.storage.delete(key)
    },
  },
}))
vi.mock('./encrypted-storage', () => ({
  isEncryptedBlob: () => true,
  readEncryptedItem: (storage: { getItem: (key: string) => Promise<string | null> }, key: string) =>
    storage.getItem(key),
  writeEncryptedItem: (storage: { setItem: (key: string, value: string) => Promise<void> }, key: string, value: string) =>
    storage.setItem(key, value),
}))

const load = async (userId: string) => {
  vi.resetModules()
  const core = await import('./persisted-cache-core')
  core.setPersistedCacheUserId(userId)
  const kept = await import('./persisted-kept-words')
  await kept.keptWordsCache.hydrate()
  return kept
}

const SUNDAY = { from: '2026-10-24T22:00:00.000Z', to: '2026-10-25T23:00:00.000Z' }

const wordsOf = (id: string, note: string, moment?: { intensity: number; descriptor: string; moodSlot?: number }) => ({
  id,
  userId: 'user-1',
  ...SUNDAY,
  note,
  ...(moment ? { moment } : {}),
})

describe('[keptWords] BH: a refused write must not freeze the words she keeps editing', () => {
  beforeEach(() => {
    mocks.storage.clear()
    mocks.failWrites = false
  })

  it('BH-5: Given the disk refused the first keep and she edited the queued words and mood before the retry, should keep the words and mood as they are now', async () => {
    const kept = await load('user-1')
    mocks.failWrites = true
    expect(await kept.keepWordsAside(wordsOf('outbox:1', 'lo primero', { intensity: 2, descriptor: 'Tranquila', moodSlot: 1 }))).toBe(false)

    mocks.failWrites = false
    expect(await kept.keepWordsAside(wordsOf('outbox:1', 'lo primero y algo más', { intensity: 5, descriptor: 'Inquieta', moodSlot: 3 }))).toBe(true)

    const onDay = kept.keptWordsOn(kept.readKeptWords(), '2026-10-25T12:00:00.000Z')
    expect(onDay?.note).toBe('lo primero y algo más')
    expect(onDay?.moment).toEqual({ intensity: 5, descriptor: 'Inquieta', moodSlot: 3 })
  })
})
