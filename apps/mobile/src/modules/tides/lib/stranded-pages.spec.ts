import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Models } from '@tides/models'
import { getLocalDayRange } from '../hooks/use-local-day-range'

const mocks = vi.hoisted(() => ({
  storage: new Map<string, string>(),
}))

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => mocks.storage.get(key) ?? null,
    setItem: async (key: string, value: string) => {
      mocks.storage.set(key, value)
    },
    removeItem: async (key: string) => {
      mocks.storage.delete(key)
    },
  },
}))
vi.mock('../../../core/services/cache/encrypted-storage', () => ({
  isEncryptedBlob: () => true,
  readEncryptedItem: (storage: { getItem: (key: string) => Promise<string | null> }, key: string) =>
    storage.getItem(key),
  writeEncryptedItem: (storage: { setItem: (key: string, value: string) => Promise<void> }, key: string, value: string) =>
    storage.setItem(key, value),
}))

const YESTERDAY_NOON = '2026-10-24T10:00:00.000Z'
const TODAY_MORNING = new Date('2026-10-25T08:00:00.000Z')
const YESTERDAY = getLocalDayRange(new Date(YESTERDAY_NOON))
const TODAY = getLocalDayRange(TODAY_MORNING)

const ENTRY_YESTERDAY = {
  id: 'entry-yesterday',
  userId: 'user-1',
  capturedAt: YESTERDAY_NOON,
  reflection: 'Ya guardado.',
  intensity: 3,
  descriptor: 'Bien',
} as Models.MoodEntry

const JOINED_PAGE = { mood: 2, intensity: 2, note: 'Ya guardado.\n\nLo que escribí sin red.', step: 2 as const }

const load = async ({ keptWordsRead = true } = {}) => {
  vi.resetModules()
  const core = await import('../../../core/services/cache/persisted-cache-core')
  core.setPersistedCacheUserId('user-1')
  const drafts = await import('../../../core/services/cache/persisted-edit-drafts')
  const kept = await import('../../../core/services/cache/persisted-kept-words')
  await drafts.entryEditDraftCache.hydrate()
  if (keptWordsRead) await kept.keptWordsCache.hydrate()
  const stranded = await import('./stranded-pages')
  return { ...drafts, ...kept, ...stranded }
}

const flush = async () => {
  for (let index = 0; index < 5; index += 1) await Promise.resolve()
}

const keptYesterdayIn = (store: Awaited<ReturnType<typeof load>>) =>
  store.keptWordsOn(store.readKeptWords(), YESTERDAY_NOON)

beforeEach(() => {
  mocks.storage.clear()
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-10-24T18:00:00.000Z'))
})

afterEach(() => {
  vi.useRealTimers()
})

describe('[setAsideStrandedEditDrafts] a page left on an entry whose day has ended', () => {
  it('Given a joined page kept with «Dejar para luego» yesterday, should find her words on that day the next day, after a fresh module load', async () => {
    const yesterday = await load()
    yesterday.keepNewEntryDraft('2026-10-24', { ...JOINED_PAGE, note: 'Lo que escribí sin red.' })
    await yesterday.keepEntryEditDraft('entry-yesterday', { ...JOINED_PAGE, entry: ENTRY_YESTERDAY }, { carriesNewEntryDraft: true })
    await flush()

    vi.setSystemTime(TODAY_MORNING)
    const nextDay = await load()
    await nextDay.setAsideStrandedEditDrafts({ now: new Date() })

    const reopened = await load()
    expect(keptYesterdayIn(reopened)).toEqual({ note: 'Lo que escribí sin red.', ids: ['edit:entry-yesterday'] })
    expect(reopened.readEntryEditDraft('entry-yesterday')).toBeNull()
    expect(reopened.readKeptWords()?.['edit:entry-yesterday']).toMatchObject({ from: YESTERDAY.from, to: YESTERDAY.to })
  })

  it('Given the sweep run again, or two at once, should keep her words once', async () => {
    const store = await load()
    await store.keepEntryEditDraft('entry-yesterday', { ...JOINED_PAGE, entry: ENTRY_YESTERDAY })

    vi.setSystemTime(TODAY_MORNING)
    await Promise.all([
      store.setAsideStrandedEditDrafts({ now: new Date() }),
      store.setAsideStrandedEditDrafts({ now: new Date() }),
    ])
    await store.setAsideStrandedEditDrafts({ now: new Date() })

    expect(keptYesterdayIn(store)).toEqual({ note: 'Lo que escribí sin red.', ids: ['edit:entry-yesterday'] })
  })

  it("Given a page on today's entry, should leave it as a draft", async () => {
    const store = await load()
    const today = { ...ENTRY_YESTERDAY, id: 'entry-today', capturedAt: TODAY_MORNING.toISOString() }
    vi.setSystemTime(TODAY_MORNING)
    await store.keepEntryEditDraft('entry-today', { ...JOINED_PAGE, entry: today })

    await store.setAsideStrandedEditDrafts({ now: new Date() })

    expect(store.readEntryEditDraft('entry-today')?.note).toBe(JOINED_PAGE.note)
    expect(store.keptWordsOn(store.readKeptWords(), TODAY.from)).toBeNull()
  })

  it('Given a page kept by an earlier build, should find its day through the entry the phone already holds', async () => {
    const store = await load()
    await store.keepEntryEditDraft('entry-yesterday', JOINED_PAGE)

    vi.setSystemTime(TODAY_MORNING)
    await store.setAsideStrandedEditDrafts({ now: new Date(), entryOf: () => ENTRY_YESTERDAY })

    expect(keptYesterdayIn(store)?.note).toBe('Lo que escribí sin red.')
    expect(store.readEntryEditDraft('entry-yesterday')).toBeNull()
  })

  it('Given a page kept by an earlier build on an entry the phone does not hold, should leave it untouched', async () => {
    const store = await load()
    await store.keepEntryEditDraft('entry-yesterday', JOINED_PAGE)

    vi.setSystemTime(TODAY_MORNING)
    await store.setAsideStrandedEditDrafts({ now: new Date(), entryOf: () => null })

    expect(store.readEntryEditDraft('entry-yesterday')).toEqual(JOINED_PAGE)
  })

  it('Given the page already saved word for word, should let the draft go and keep nothing twice', async () => {
    const store = await load()
    await store.keepEntryEditDraft('entry-yesterday', { ...JOINED_PAGE, entry: ENTRY_YESTERDAY })

    vi.setSystemTime(TODAY_MORNING)
    await store.setAsideStrandedEditDrafts({
      now: new Date(),
      entryOf: () => ({ ...ENTRY_YESTERDAY, reflection: JOINED_PAGE.note }),
    })

    expect(store.readEntryEditDraft('entry-yesterday')).toBeNull()
    expect(keptYesterdayIn(store)).toBeNull()
  })

  it('Given a page holding only the saved words, should let the draft go with nothing kept', async () => {
    const store = await load()
    await store.keepEntryEditDraft('entry-yesterday', { ...JOINED_PAGE, note: 'Ya guardado.', entry: ENTRY_YESTERDAY })

    vi.setSystemTime(TODAY_MORNING)
    await store.setAsideStrandedEditDrafts({ now: new Date() })

    expect(store.readEntryEditDraft('entry-yesterday')).toBeNull()
    expect(keptYesterdayIn(store)).toBeNull()
  })

  it('Given the kept words cannot be stored yet, should keep the draft rather than lose the words', async () => {
    const owner = await load()
    await owner.keepEntryEditDraft('entry-yesterday', { ...JOINED_PAGE, entry: ENTRY_YESTERDAY })
    await flush()

    vi.setSystemTime(TODAY_MORNING)
    const store = await load({ keptWordsRead: false })
    await store.setAsideStrandedEditDrafts({ now: new Date() })

    const reopened = await load()
    expect(reopened.readEntryEditDraft('entry-yesterday')?.note).toBe(JOINED_PAGE.note)
    expect(keptYesterdayIn(reopened)).toBeNull()
  })

  it('Given a page that carried kept words onto the entry, should keep the whole page once in their place', async () => {
    const store = await load()
    await store.keepWordsAside({ id: 'outbox:1', userId: 'user-1', ...YESTERDAY, note: 'Lo que escribí sin red.' })
    await store.keepEntryEditDraft('entry-yesterday', {
      ...JOINED_PAGE,
      note: 'Ya guardado.\n\nLo que escribí sin red. Y algo más.',
      entry: ENTRY_YESTERDAY,
      carried: ['outbox:1'],
    })

    vi.setSystemTime(TODAY_MORNING)
    await store.setAsideStrandedEditDrafts({ now: new Date() })

    expect(keptYesterdayIn(store)).toEqual({ note: 'Lo que escribí sin red. Y algo más.', ids: ['edit:entry-yesterday'] })
  })
})

describe('[setAsideEditDraftIfStranded] a page kept after its day has ended', () => {
  it('Given an edit kept to the phone after midnight, should set it aside on its own day straight away', async () => {
    const store = await load()
    vi.setSystemTime(TODAY_MORNING)
    await store.keepEntryEditDraft('entry-yesterday', { ...JOINED_PAGE, entry: ENTRY_YESTERDAY })

    await store.setAsideEditDraftIfStranded('entry-yesterday', new Date())

    expect(keptYesterdayIn(store)?.note).toBe('Lo que escribí sin red.')
    expect(store.readEntryEditDraft('entry-yesterday')).toBeNull()
  })

  it('Given an edit kept before midnight, should leave it as a draft', async () => {
    const store = await load()
    await store.keepEntryEditDraft('entry-yesterday', { ...JOINED_PAGE, entry: ENTRY_YESTERDAY })

    await store.setAsideEditDraftIfStranded('entry-yesterday', new Date())

    expect(store.readEntryEditDraft('entry-yesterday')?.note).toBe(JOINED_PAGE.note)
    expect(keptYesterdayIn(store)).toBeNull()
  })
})

describe('[setAsideEditedPage] a save the server refused for its day', () => {
  it('Given an edit refused after its day, should keep the words beyond the saved page with the moment she chose', async () => {
    const store = await load()

    expect(
      await store.setAsideEditedPage({
        entry: ENTRY_YESTERDAY,
        note: JOINED_PAGE.note,
        moment: { intensity: 2, descriptor: 'Bajo', moodSlot: 1 },
      }),
    ).toBe('kept')

    expect(keptYesterdayIn(store)).toEqual({
      note: 'Lo que escribí sin red.',
      ids: ['edit:entry-yesterday'],
      moment: { intensity: 2, descriptor: 'Bajo', moodSlot: 1 },
    })
  })
})

describe('[setAsideEditedPage] what the refusal leaves', () => {
  it('Given a refused edit that brought no new words, should say there was nothing new to keep', async () => {
    const store = await load()

    expect(await store.setAsideEditedPage({ entry: ENTRY_YESTERDAY, note: ENTRY_YESTERDAY.reflection })).toBe('nothing-new')
    expect(keptYesterdayIn(store)).toBeNull()
  })

  it('Given the kept words cannot be stored yet, should say so, so the save shows its error instead of closing', async () => {
    const store = await load({ keptWordsRead: false })

    expect(await store.setAsideEditedPage({ entry: ENTRY_YESTERDAY, note: JOINED_PAGE.note })).toBe('not-stored')
  })
})

describe('[settleCommittingNewEntryDrafts] a page kept while its save was in flight', () => {
  const PAGE = { mood: 2, intensity: 2, note: 'Lo de hoy.', step: 2 as const }
  const keepCommitting = async () => {
    const store = await load()
    store.keepNewEntryDraft('2026-10-24', { ...PAGE, committing: true })
    await flush()
    return store
  }

  it('Given the save landed on the server, should drop the draft so it is not offered again', async () => {
    const store = await keepCommitting()
    const lookUp = vi.fn(async () => ({
      kind: 'found' as const,
      entry: { ...ENTRY_YESTERDAY, reflection: 'Lo de hoy.', intensity: 3, moodSlot: 2 },
    }))

    await store.settleCommittingNewEntryDrafts(lookUp)

    expect(lookUp).toHaveBeenCalledWith(YESTERDAY)
    expect(store.readNewEntryDraft()).toBeNull()
  })

  it('Given no entry on that day, should keep her words as an ordinary draft', async () => {
    const store = await keepCommitting()

    await store.settleCommittingNewEntryDrafts(async () => ({ kind: 'found', entry: null }))

    expect(store.readNewEntryDraft()).toEqual(PAGE)
  })

  it('Given another page saved that day, should keep her words as an ordinary draft', async () => {
    const store = await keepCommitting()

    await store.settleCommittingNewEntryDrafts(async () => ({ kind: 'found', entry: ENTRY_YESTERDAY }))

    expect(store.readNewEntryDraft()).toEqual(PAGE)
  })

  it('Given the server out of reach, should leave the draft to be looked at again', async () => {
    const store = await keepCommitting()

    await store.settleCommittingNewEntryDrafts(async () => ({ kind: 'unreachable' }))

    expect(store.readNewEntryDraft()).toEqual({ ...PAGE, committing: true })
  })
})
