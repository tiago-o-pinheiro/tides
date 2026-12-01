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

const load = async (userId: string, { hydrate = true } = {}) => {
  vi.resetModules()
  const core = await import('./persisted-cache-core')
  core.setPersistedCacheUserId(userId)
  const kept = await import('./persisted-kept-words')
  if (hydrate) await kept.keptWordsCache.hydrate()
  return kept
}

const SATURDAY = { from: '2026-10-23T22:00:00.000Z', to: '2026-10-24T22:00:00.000Z' }
const SUNDAY = { from: '2026-10-24T22:00:00.000Z', to: '2026-10-25T23:00:00.000Z' }

const wordsOf = (id: string, note: string, day = SUNDAY) => ({ id, userId: 'user-1', ...day, note })

describe('[keptWords]', () => {
  beforeEach(() => {
    mocks.storage.clear()
    mocks.failWrites = false
  })

  it("Given words a drained save could not land, should keep them on that day's page after a fresh module load", async () => {
    const first = await load('user-1')
    expect(await first.keepWordsAside(wordsOf('outbox:1', 'lo que no cupo'))).toBe(true)

    const reopened = await load('user-1')
    expect(reopened.keptWordsOn(reopened.readKeptWords(), '2026-10-25T09:00:00.000Z')).toEqual({
      note: 'lo que no cupo',
      ids: ['outbox:1'],
    })
    expect(reopened.keptWordsOn(reopened.readKeptWords(), '2026-10-24T09:00:00.000Z')).toBeNull()
  })

  it('Given the mood and intensity she chose with the words, should bring them back with the words after a fresh module load', async () => {
    const first = await load('user-1')
    await first.keepWordsAside({ ...wordsOf('outbox:1', 'lo que no cupo'), moment: { intensity: 4, descriptor: 'Bajo', moodSlot: 2 } })

    const reopened = await load('user-1')
    expect(reopened.keptWordsOn(reopened.readKeptWords(), '2026-10-25T09:00:00.000Z')).toEqual({
      note: 'lo que no cupo',
      ids: ['outbox:1'],
      moment: { intensity: 4, descriptor: 'Bajo', moodSlot: 2 },
    })
  })

  it('Given words kept by an earlier build with no mood, should still bring the words back, with no mood to restore', async () => {
    mocks.storage.set(
      'tides.cache.keptWords.v1.user-1',
      JSON.stringify({ version: 1, data: { 'outbox:1': { ...SUNDAY, note: 'de antes', keptAt: '2026-10-25T08:00:00.000Z' } } }),
    )
    const kept = await load('user-1')

    expect(kept.keptWordsOn(kept.readKeptWords(), '2026-10-25T09:00:00.000Z')).toEqual({ note: 'de antes', ids: ['outbox:1'] })
  })

  it('Given a mood that no longer reads, should keep the words and drop only the mood', async () => {
    mocks.storage.set(
      'tides.cache.keptWords.v1.user-1',
      JSON.stringify({
        version: 1,
        data: { 'outbox:1': { ...SUNDAY, note: 'de antes', keptAt: '2026-10-25T08:00:00.000Z', moment: { intensity: 9 } } },
      }),
    )
    const kept = await load('user-1')

    expect(kept.keptWordsOn(kept.readKeptWords(), '2026-10-25T09:00:00.000Z')).toEqual({ note: 'de antes', ids: ['outbox:1'] })
  })

  it('Given two sets of words on one day with their moods, should restore the mood kept last', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    const kept = await load('user-1')
    vi.setSystemTime(new Date('2026-10-25T08:00:00.000Z'))
    await kept.keepWordsAside({ ...wordsOf('outbox:2', 'primero'), moment: { intensity: 2, descriptor: 'A gusto', moodSlot: 0 } })
    vi.setSystemTime(new Date('2026-10-25T09:00:00.000Z'))
    await kept.keepWordsAside({ ...wordsOf('outbox:1', 'después'), moment: { intensity: 5, descriptor: 'Inquieta' } })
    vi.useRealTimers()

    expect(kept.keptWordsOn(kept.readKeptWords(), '2026-10-25T12:00:00.000Z')?.moment).toEqual({ intensity: 5, descriptor: 'Inquieta' })
  })

  it('Given two sets of words on the same day, should show them in the order they were kept, a blank line apart', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    const kept = await load('user-1')
    vi.setSystemTime(new Date('2026-10-25T08:00:00.000Z'))
    await kept.keepWordsAside(wordsOf('outbox:2', 'primero'))
    vi.setSystemTime(new Date('2026-10-25T09:00:00.000Z'))
    await kept.keepWordsAside(wordsOf('outbox:1', 'después'))
    vi.useRealTimers()

    expect(kept.keptWordsOn(kept.readKeptWords(), '2026-10-25T12:00:00.000Z')).toEqual({
      note: 'primero\n\ndespués',
      ids: ['outbox:2', 'outbox:1'],
    })
  })

  it('Given the same queued item replayed after a crash, should keep its words once', async () => {
    const kept = await load('user-1')
    await kept.keepWordsAside(wordsOf('outbox:1', 'una vez'))
    await kept.keepWordsAside(wordsOf('outbox:1', 'una vez'))

    expect(kept.keptWordsOn(kept.readKeptWords(), '2026-10-25T12:00:00.000Z')?.note).toBe('una vez')
  })

  it('Given the disk refuses the write, should say the words are not stored so the queue keeps them', async () => {
    const kept = await load('user-1')
    mocks.failWrites = true

    expect(await kept.keepWordsAside(wordsOf('outbox:1', 'sin sitio'))).toBe(false)
    expect(kept.takeKeptWordsAnnouncement()).toBe(false)
  })

  it('Given the disk refuses the write, should leave nothing in memory that the next keep could freeze', async () => {
    const kept = await load('user-1')
    mocks.failWrites = true
    await kept.keepWordsAside(wordsOf('outbox:1', 'sin sitio'))

    expect(kept.readKeptWords()).toBeNull()
  })

  it('Given the same item kept again with newer words, should keep its place on the day and its newest words', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    const kept = await load('user-1')
    vi.setSystemTime(new Date('2026-10-25T08:00:00.000Z'))
    await kept.keepWordsAside(wordsOf('outbox:1', 'primero'))
    vi.setSystemTime(new Date('2026-10-25T09:00:00.000Z'))
    await kept.keepWordsAside(wordsOf('outbox:2', 'después'))
    vi.setSystemTime(new Date('2026-10-25T10:00:00.000Z'))
    await kept.keepWordsAside(wordsOf('outbox:1', 'primero, y algo más'))
    vi.useRealTimers()

    const reopened = await load('user-1')
    expect(reopened.keptWordsOn(reopened.readKeptWords(), '2026-10-25T12:00:00.000Z')?.note).toBe('primero, y algo más\n\ndespués')
  })

  it('Given «borrarlo» on one day while another day is being kept, should store both changes', async () => {
    const kept = await load('user-1')
    await kept.keepWordsAside(wordsOf('outbox:1', 'sábado', SATURDAY))

    const keeping = kept.keepWordsAside(wordsOf('outbox:2', 'domingo'))
    const discarding = kept.discardKeptWords(['outbox:1'])
    await Promise.all([keeping, discarding])

    const reopened = await load('user-1')
    expect(reopened.keptWordsOn(reopened.readKeptWords(), '2026-10-24T12:00:00.000Z')).toBeNull()
    expect(reopened.keptWordsOn(reopened.readKeptWords(), '2026-10-25T12:00:00.000Z')?.note).toBe('domingo')
  })

  it('Given the disk refuses «borrarlo», should keep the words on the page', async () => {
    const kept = await load('user-1')
    await kept.keepWordsAside(wordsOf('outbox:1', 'domingo'))
    mocks.failWrites = true

    expect(await kept.discardKeptWords(['outbox:1'])).toBe(false)
    expect(kept.keptWordsOn(kept.readKeptWords(), '2026-10-25T12:00:00.000Z')?.note).toBe('domingo')
  })

  it('Given the store not yet read from disk, should refuse rather than overwrite what is already kept', async () => {
    const first = await load('user-1')
    await first.keepWordsAside(wordsOf('outbox:1', 'de antes', SATURDAY))

    const early = await load('user-1', { hydrate: false })
    expect(await early.keepWordsAside(wordsOf('outbox:2', 'de ahora'))).toBe(false)

    const reopened = await load('user-1')
    expect(reopened.keptWordsOn(reopened.readKeptWords(), '2026-10-24T09:00:00.000Z')?.note).toBe('de antes')
  })

  it('Given words queued under another account, should not keep them in this one', async () => {
    const kept = await load('user-2')

    expect(await kept.keepWordsAside(wordsOf('outbox:1', 'ajenas'))).toBe(false)
    expect(kept.readKeptWords()).toBeNull()
  })

  it('Given words kept, should announce them once and tell the day page the store changed', async () => {
    const kept = await load('user-1')
    const changed = vi.fn()
    kept.subscribeKeptWords(changed)

    await kept.keepWordsAside(wordsOf('outbox:1', 'aquí'))

    expect(changed).toHaveBeenCalled()
    expect(kept.takeKeptWordsAnnouncement()).toBe(true)
    expect(kept.takeKeptWordsAnnouncement()).toBe(false)
  })

  it('Given a page set aside that already holds the kept words it carried, should keep those words once', async () => {
    const kept = await load('user-1')
    await kept.keepWordsAside(wordsOf('outbox:1', 'lo que no cupo'))

    expect(
      await kept.keepWordsAside({ ...wordsOf('edit:entry-1', 'lo que no cupo\n\ny algo más'), supersedes: ['outbox:1'] }),
    ).toBe(true)

    const reopened = await load('user-1')
    expect(reopened.keptWordsOn(reopened.readKeptWords(), '2026-10-25T12:00:00.000Z')).toEqual({
      note: 'lo que no cupo\n\ny algo más',
      ids: ['edit:entry-1'],
    })
  })

  it('Given a page set aside that no longer holds the kept words it carried, should keep both', async () => {
    const kept = await load('user-1')
    await kept.keepWordsAside(wordsOf('outbox:1', 'lo que no cupo'))

    await kept.keepWordsAside({ ...wordsOf('edit:entry-1', 'otra cosa'), supersedes: ['outbox:1'] })

    expect(kept.keptWordsOn(kept.readKeptWords(), '2026-10-25T12:00:00.000Z')?.ids).toEqual(['outbox:1', 'edit:entry-1'])
  })

  it('Given the person deletes them, should drop only those words and leave other days alone', async () => {
    const kept = await load('user-1')
    await kept.keepWordsAside(wordsOf('outbox:1', 'sábado', SATURDAY))
    await kept.keepWordsAside(wordsOf('outbox:2', 'domingo'))

    expect(await kept.discardKeptWords(['outbox:2'])).toBe(true)

    expect(kept.keptWordsOn(kept.readKeptWords(), '2026-10-25T12:00:00.000Z')).toBeNull()
    expect(kept.keptWordsOn(kept.readKeptWords(), '2026-10-24T12:00:00.000Z')?.note).toBe('sábado')
  })

  it('Given another account signs in before a queued keep runs, should not write the first account\'s words into the new account', async () => {
    const kept = await load('user-1')
    const core = await import('./persisted-cache-core')

    const pending = kept.keepWordsAside(wordsOf('outbox:1', 'de la primera cuenta'))
    core.setPersistedCacheUserId('user-2')

    expect(await pending).toBe(false)
    expect(mocks.storage.get('tides.cache.keptWords.v1.user-2')).toBeUndefined()
    expect(JSON.stringify(kept.readKeptWords() ?? {})).not.toContain('de la primera cuenta')
  })
})
