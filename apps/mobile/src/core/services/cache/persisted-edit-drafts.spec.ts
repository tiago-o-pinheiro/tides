import { beforeEach, describe, expect, it, vi } from 'vitest'
import { REFLECTION_MAX_LENGTH, type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  storage: new Map<string, string>(),
}))

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => mocks.storage.get(key) ?? null,
    setItem: async (key: string, value: string) => { mocks.storage.set(key, value) },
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
  const drafts = await import('./persisted-edit-drafts')
  await drafts.entryEditDraftCache.hydrate()
  return drafts
}

const flush = async () => {
  for (let index = 0; index < 5; index += 1) await Promise.resolve()
}

const draft = { mood: 2, intensity: 3, note: 'Changed while offline.', step: 2 as const }

describe('[entryEditDraftCache]', () => {
  beforeEach(() => mocks.storage.clear())

  it.each([
    { threadId: 't1', label: 'las actas', sourceEntryId: 'source-1' },
    { threadId: 't1', label: 'las actas' },
    null,
  ])('round-trips a new draft attachment %j', async (resuming) => {
    const first = await load('user-1')
    first.keepNewEntryDraft('2026-10-29', { ...draft, resuming })
    await flush()

    const reopened = await load('user-1')
    expect(reopened.readNewEntryDraft()).toEqual({ ...draft, resuming })
  })

  it('restores a kept edit after a fresh module load and keeps entries separate', async () => {
    const first = await load('user-1')
    void first.keepEntryEditDraft('entry-1', draft)
    void first.keepEntryEditDraft('entry-2', { ...draft, note: 'The second entry.' })
    await flush()

    const reopened = await load('user-1')
    expect(reopened.readEntryEditDraft('entry-1')).toEqual(draft)
    expect(reopened.readEntryEditDraft('entry-2')?.note).toBe('The second entry.')
    expect(reopened.readEntryEditDraft('entry-3')).toBeNull()
  })

  it('removes only the explicitly discarded entry and scopes drafts to their account', async () => {
    const first = await load('user-1')
    first.keepEntryEditDraft('entry-1', draft)
    first.keepEntryEditDraft('entry-2', { ...draft, note: 'Another entry.' })
    first.discardEntryEditDraft('entry-1')
    await flush()

    const reopened = await load('user-1')
    expect(reopened.readEntryEditDraft('entry-1')).toBeNull()
    expect(reopened.readEntryEditDraft('entry-2')?.note).toBe('Another entry.')
    const other = await load('user-2')
    expect(other.readEntryEditDraft('entry-2')).toBeNull()
  })

  it("Given a new entry's draft kept yesterday, should offer it to the next new entry whatever the day, after a fresh module load", async () => {
    const first = await load('user-1')
    first.keepNewEntryDraft('2026-10-24', draft)
    await flush()

    const reopened = await load('user-1')
    expect(reopened.readNewEntryDraft()).toEqual(draft)
  })

  it("Given yesterday's draft carried on and kept again today, should hold one new-entry draft under today and leave edits alone", async () => {
    const first = await load('user-1')
    first.keepEntryEditDraft('entry-1', draft)
    first.keepNewEntryDraft('2026-10-24', { ...draft, note: 'Yesterday.' })
    first.keepNewEntryDraft('2026-10-25', { ...draft, note: 'Yesterday. And today.' })
    await flush()

    const reopened = await load('user-1')
    expect(Object.keys(reopened.entryEditDraftCache.read() ?? {}).sort()).toEqual(['entry-1', 'new:2026-10-25'])
    expect(reopened.readNewEntryDraft()?.note).toBe('Yesterday. And today.')
    expect(reopened.readEntryEditDraft('entry-1')).toEqual(draft)
  })

  it('Given a draft an earlier build kept under the undated key, should offer it to the next new entry and move it under the day once kept', async () => {
    const first = await load('user-1')
    void first.keepEntryEditDraft('new', { ...draft, note: 'From the earlier build.' })
    await flush()

    const reopened = await load('user-1')
    const restored = reopened.readNewEntryDraft()
    expect(restored?.note).toBe('From the earlier build.')
    reopened.keepNewEntryDraft('2026-10-25', restored!)
    expect(reopened.readEntryEditDraft('new')).toBeNull()
    expect(reopened.readNewEntryDraft()?.note).toBe('From the earlier build.')
  })

  it('Given the new entry is saved or its draft deleted, should drop every new-entry draft and keep the edits', async () => {
    const first = await load('user-1')
    void first.keepEntryEditDraft('new', draft)
    void first.keepEntryEditDraft('entry-1', draft)
    first.discardNewEntryDrafts()
    await flush()

    const reopened = await load('user-1')
    expect(reopened.readNewEntryDraft()).toBeNull()
    expect(reopened.readEntryEditDraft('entry-1')).toEqual(draft)
  })

  it("Given a new entry's words carried onto today's saved entry, should keep them under the entry and drop the new-entry draft in one write", async () => {
    const first = await load('user-1')
    first.keepNewEntryDraft('2026-10-24', { ...draft, note: 'Half a thought.' })
    const stored = await first.keepEntryEditDraft('entry-1', { ...draft, note: 'Saved.\n\nHalf a thought.' }, { carriesNewEntryDraft: true })

    const reopened = await load('user-1')
    expect(stored).toBe(true)
    expect(reopened.readNewEntryDraft()).toBeNull()
    expect(reopened.readEntryEditDraft('entry-1')?.note).toBe('Saved.\n\nHalf a thought.')
  })

  it("Given a carried page saved, should drop the entry's draft and the new-entry draft it carried", async () => {
    const first = await load('user-1')
    first.keepNewEntryDraft('2026-10-24', draft)
    void first.keepEntryEditDraft('entry-1', draft)
    void first.keepEntryEditDraft('entry-2', draft)
    first.discardEntryEditDraft('entry-1', { carriesNewEntryDraft: true })
    await flush()

    const reopened = await load('user-1')
    expect(Object.keys(reopened.entryEditDraftCache.read() ?? {})).toEqual(['entry-2'])
  })

  it('Given a joined page longer than one page may be, should restore it whole rather than drop every draft', async () => {
    const joined = 'Lo que ya estaba. '.repeat(400)
    const first = await load('user-1')
    void first.keepEntryEditDraft('entry-1', { ...draft, note: joined })
    void first.keepEntryEditDraft('entry-2', draft)
    await flush()

    const reopened = await load('user-1')
    expect(joined.length).toBeGreaterThan(REFLECTION_MAX_LENGTH)
    expect(reopened.readEntryEditDraft('entry-1')?.note).toBe(joined)
    expect(reopened.readEntryEditDraft('entry-2')).toEqual(draft)
  })

  it('Given a kept edit as long as a reflection may be, should restore it whole beside the others', async () => {
    const longest = 'Hoy acepté para no tener la conversación. '.repeat(120).slice(0, REFLECTION_MAX_LENGTH)
    const first = await load('user-1')
    first.keepEntryEditDraft('entry-1', { ...draft, note: longest })
    first.keepEntryEditDraft('entry-2', draft)
    await flush()

    const reopened = await load('user-1')
    expect(reopened.readEntryEditDraft('entry-1')?.note).toBe(longest)
    expect(reopened.readEntryEditDraft('entry-2')).toEqual(draft)
  })
})

const ENTRY = {
  id: 'entry-1',
  userId: 'user-1',
  capturedAt: '2026-10-24T09:00:00.000Z',
  reflection: 'Ya guardado.',
  intensity: 3,
  descriptor: 'Bien',
} as Models.MoodEntry

describe('[entryEditDraftCache] the page remembers what it was written on', () => {
  beforeEach(() => mocks.storage.clear())

  it('Given an edit kept with its entry and the kept words it carries, should restore both after a fresh module load', async () => {
    const first = await load('user-1')
    await first.keepEntryEditDraft('entry-1', { ...draft, entry: ENTRY, carried: ['outbox:1'] })

    const reopened = await load('user-1')
    expect(reopened.readEntryEditDraft('entry-1')?.entry?.capturedAt).toBe(ENTRY.capturedAt)
    expect(reopened.readEntryEditDraft('entry-1')?.carried).toEqual(['outbox:1'])
    expect(reopened.readEntryEditDrafts()).toEqual([['entry-1', reopened.readEntryEditDraft('entry-1')]])
  })

  it('Given a page swept while she kept writing, should leave her newer page in place', async () => {
    const drafts = await load('user-1')
    const seen = { ...draft }
    const newer = { ...draft, note: 'Changed while offline, and more.' }
    await drafts.keepEntryEditDraft('entry-1', seen)
    await drafts.keepEntryEditDraft('entry-1', newer)

    drafts.discardEntryEditDraftIfUnchanged('entry-1', seen)
    expect(drafts.readEntryEditDraft('entry-1')?.note).toBe('Changed while offline, and more.')

    drafts.discardEntryEditDraftIfUnchanged('entry-1', newer)
    expect(drafts.readEntryEditDraft('entry-1')).toBeNull()
  })

  it('Given a new page kept while its save was in flight, should list it once and drop it when the entry landed', async () => {
    const first = await load('user-1')
    first.keepNewEntryDraft('2026-10-24', { ...draft, committing: true })
    await flush()

    const reopened = await load('user-1')
    const listed = reopened.readCommittingNewEntryDrafts()
    expect(listed.map(({ dayKey }) => dayKey)).toEqual(['2026-10-24'])

    listed.forEach((committing) => reopened.settleCommittingNewEntryDraft(committing, 'landed'))
    expect(reopened.readNewEntryDraft()).toBeNull()
  })

  it('Given a new page whose save never landed, should keep her words as an ordinary draft', async () => {
    const drafts = await load('user-1')
    const committing = { dayKey: '2026-10-24', draft: { ...draft, committing: true as const } }
    drafts.keepNewEntryDraft(committing.dayKey, committing.draft)

    drafts.settleCommittingNewEntryDraft(committing, 'unsaved')

    expect(drafts.readNewEntryDraft()).toEqual(draft)
    expect(drafts.readCommittingNewEntryDrafts()).toEqual([])
  })

  it('Given she kept writing after the save was sent, should leave the newer page untouched', async () => {
    const drafts = await load('user-1')
    const committing = { dayKey: '2026-10-24', draft: { ...draft, committing: true as const } }
    drafts.keepNewEntryDraft(committing.dayKey, committing.draft)
    drafts.keepNewEntryDraft('2026-10-24', { ...draft, note: 'Otra cosa.' })

    drafts.settleCommittingNewEntryDraft(committing, 'landed')

    expect(drafts.readNewEntryDraft()?.note).toBe('Otra cosa.')
  })
})
