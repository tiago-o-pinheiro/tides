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
    removeItem: async (key: string) => { mocks.storage.delete(key) },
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
  const dreamWords = await import('./persisted-dream-words')
  const keptWords = await import('./persisted-kept-words')
  await dreamWords.dreamWordsCache.hydrate()
  await keptWords.keptWordsCache.hydrate()
  return { dreamWords, keptWords, core }
}

const NIGHT = '2026-10-25'
const wordsOf = (id: string, note: string, dayKey = NIGHT) => ({ id, userId: 'user-1', dayKey, note })

describe('[dreamWords]', () => {
  beforeEach(() => {
    mocks.storage.clear()
    mocks.failWrites = false
  })

  it('Given conflicting dream words, should bring them back for that night after a fresh module load', async () => {
    const first = await load('user-1')
    expect(await first.dreamWords.keepDreamWordsAside(wordsOf('outbox:1', 'el mar'))).toBe(true)

    const reopened = await load('user-1')
    const onNight = reopened.dreamWords.dreamWordsOn(reopened.dreamWords.readDreamWords(), NIGHT)
    expect(onNight?.note).toBe('el mar')
    expect(onNight?.ids).toEqual(['outbox:1'])
    expect(reopened.dreamWords.dreamWordsOn(reopened.dreamWords.readDreamWords(), '2026-10-24')).toBeNull()
  })

  it('Given dream words are kept, should never change what the day page reads as kept words', async () => {
    const { dreamWords, keptWords } = await load('user-1')
    await dreamWords.keepDreamWordsAside(wordsOf('outbox:1', 'el mar'))

    expect(keptWords.readKeptWords()).toBeNull()
    expect(keptWords.keptWordsOn(keptWords.readKeptWords(), '2026-10-25T09:00:00.000Z')).toBeNull()
    expect([...mocks.storage.keys()].some((key) => key.includes('keptWords') && mocks.storage.get(key)?.includes('el mar'))).toBe(false)
  })

  it("Given day kept words exist, should never surface them as a night's dream words", async () => {
    const { dreamWords, keptWords } = await load('user-1')
    await keptWords.keepWordsAside({
      id: 'outbox:2',
      userId: 'user-1',
      from: '2026-10-24T22:00:00.000Z',
      to: '2026-10-25T22:00:00.000Z',
      note: 'del día',
    })
    expect(dreamWords.dreamWordsOn(dreamWords.readDreamWords(), NIGHT)).toBeNull()
  })

  it('Given a write for another session, should store nothing', async () => {
    const { dreamWords } = await load('user-1')
    expect(await dreamWords.keepDreamWordsAside({ ...wordsOf('outbox:1', 'el mar'), userId: 'user-2' })).toBe(false)
    expect(dreamWords.readDreamWords()).toBeNull()
  })

  it('Given storage fails, should report the words were not kept', async () => {
    const { dreamWords } = await load('user-1')
    mocks.failWrites = true
    expect(await dreamWords.keepDreamWordsAside(wordsOf('outbox:1', 'el mar'))).toBe(false)
  })

  it('Given the same queued dream is kept twice, should hold its latest words once', async () => {
    const { dreamWords } = await load('user-1')
    await dreamWords.keepDreamWordsAside(wordsOf('outbox:1', 'el mar'))
    await dreamWords.keepDreamWordsAside(wordsOf('outbox:1', 'el mar y la luna'))
    expect(dreamWords.dreamWordsOn(dreamWords.readDreamWords(), NIGHT)?.note).toBe('el mar y la luna')
  })

  it('Given words are let go and then undone, should hold them again', async () => {
    const { dreamWords } = await load('user-1')
    await dreamWords.keepDreamWordsAside(wordsOf('outbox:1', 'el mar'))
    const kept = dreamWords.dreamWordsOn(dreamWords.readDreamWords(), NIGHT)!
    expect(await dreamWords.discardDreamWords(kept.ids)).toBe(true)
    expect(dreamWords.dreamWordsOn(dreamWords.readDreamWords(), NIGHT)).toBeNull()
    expect(await dreamWords.restoreDreamWords(kept.records)).toBe(true)
    expect(dreamWords.dreamWordsOn(dreamWords.readDreamWords(), NIGHT)?.note).toBe('el mar')
  })

  it('Given the session signs out, should clear the words', async () => {
    const { dreamWords } = await load('user-1')
    await dreamWords.keepDreamWordsAside(wordsOf('outbox:1', 'el mar'))
    dreamWords.dreamWordsCache.clear()
    expect(dreamWords.readDreamWords()).toBeNull()
  })

  it('Given an undo queued behind a pending write and the account changes, should not restore into the new account', async () => {
    const { dreamWords, core } = await load('user-1')
    const records = { 'outbox:1': { dayKey: NIGHT, note: 'el mar', keptAt: '2026-10-25T09:00:00.000Z' } }
    const pendingKeep = dreamWords.keepDreamWordsAside(wordsOf('outbox:2', 'la luna'))
    const queuedUndo = dreamWords.restoreDreamWords(records)
    core.setPersistedCacheUserId('user-2')
    await dreamWords.dreamWordsCache.hydrate()
    await pendingKeep
    expect(await queuedUndo).toBe(false)
    expect(dreamWords.readDreamWords()).toBeNull()
    expect([...mocks.storage.entries()].some(([key, value]) => key.endsWith('user-2') && value.includes('el mar'))).toBe(false)
  })

  it('Given a discard queued behind a pending write and the account changes, should leave the new account untouched', async () => {
    const { dreamWords, core } = await load('user-1')
    const pendingKeep = dreamWords.keepDreamWordsAside(wordsOf('outbox:2', 'la luna'))
    const queuedDiscard = dreamWords.discardDreamWords(['outbox:2'])
    core.setPersistedCacheUserId('user-2')
    await dreamWords.dreamWordsCache.hydrate()
    await pendingKeep
    expect(await queuedDiscard).toBe(false)
  })
})
