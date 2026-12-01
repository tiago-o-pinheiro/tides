import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Models } from '@tides/models'

type KeptMap = Record<string, { note: string }>

const mocks = vi.hoisted(() => ({
  readEntryEditDraft: vi.fn((_entryId: string): unknown => null),
  keepEntryEditDraft: vi.fn(async (_entryId: string, _draft: unknown) => true),
  discardKeptWords: vi.fn(),
  readKeptWords: vi.fn((): KeptMap | null => null),
}))

vi.mock('../../../../../core/services/cache', () => ({
  readEntryEditDraft: mocks.readEntryEditDraft,
  keepEntryEditDraft: mocks.keepEntryEditDraft,
  discardKeptWords: mocks.discardKeptWords,
  readKeptWords: mocks.readKeptWords,
  keptWordsOn: (kept: KeptMap | null) => {
    const ids = Object.keys(kept ?? {})
    return ids.length === 0 ? null : { note: ids.map((id) => kept?.[id]?.note).join('\n\n'), ids }
  },
}))

import { carryKeptWords } from './carry-kept-words'
import { editBaselineOf, WRITING_STEP } from './composer-seed'

const MOOD_WORDS = ['A gusto', 'Tranquila', 'Bajo', 'Inquieta']
const ENTRY = {
  id: 'entry-today',
  intensity: 4,
  moodSlot: 2,
  descriptor: 'Bajo',
  reflection: 'lo de esta mañana',
} as Models.MoodEntry
const KEPT = { note: 'lo que escribí sin red', ids: ['outbox-1'] }

const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('[carryKeptWords]', () => {
  beforeEach(() => {
    Object.values(mocks).forEach((mock) => mock.mockClear())
    mocks.readEntryEditDraft.mockImplementation(() => null)
    mocks.keepEntryEditDraft.mockImplementation(async () => true)
    mocks.readKeptWords.mockImplementation(() => null)
  })

  it("Given today's saved words, should join hers after one blank line and keep the page as today's entry's draft", async () => {
    const joined = carryKeptWords(ENTRY, KEPT, MOOD_WORDS)
    await settle()

    expect(joined).toEqual({ note: 'lo de esta mañana\n\nlo que escribí sin red', broughtFrom: 19 })
    expect(mocks.keepEntryEditDraft).toHaveBeenCalledWith('entry-today', {
      ...editBaselineOf(ENTRY, { step: WRITING_STEP, fallbackMood: null, moodWords: MOOD_WORDS }),
      note: joined?.note,
      entry: ENTRY,
      carried: KEPT.ids,
    })
  })

  it("Given a draft already left on today's entry, should join onto that page rather than the saved one", async () => {
    mocks.readEntryEditDraft.mockImplementation(() => ({ mood: 1, intensity: 0, note: 'un borrador', step: WRITING_STEP }))
    const joined = carryKeptWords(ENTRY, KEPT, MOOD_WORDS)
    await settle()

    expect(joined?.note).toBe('un borrador\n\nlo que escribí sin red')
    expect(mocks.keepEntryEditDraft).toHaveBeenCalledWith('entry-today', {
      mood: 1,
      intensity: 0,
      note: 'un borrador\n\nlo que escribí sin red',
      step: WRITING_STEP,
      entry: ENTRY,
      carried: KEPT.ids,
    })
  })

  it('Given the joined page stored on the phone, should leave the kept copy in place until the page itself is saved', async () => {
    carryKeptWords(ENTRY, KEPT, MOOD_WORDS)
    await settle()

    expect(mocks.discardKeptWords).not.toHaveBeenCalled()
  })

  it('Given kept words already carried onto the page she left for later, should open that page without joining them twice', async () => {
    mocks.readEntryEditDraft.mockImplementation(() => ({
      mood: 1, intensity: 0, note: 'lo de esta mañana\n\nlo que escribí sin red', step: WRITING_STEP, carried: ['outbox-1'],
    }))

    const joined = carryKeptWords(ENTRY, KEPT, MOOD_WORDS)
    await settle()

    expect(joined).toBeNull()
    expect(mocks.keepEntryEditDraft).not.toHaveBeenCalled()
  })

  it('Given new kept words beside ones already carried, should join only the new ones', async () => {
    mocks.readEntryEditDraft.mockImplementation(() => ({
      mood: 1, intensity: 0, note: 'lo de esta mañana\n\nlo que escribí sin red', step: WRITING_STEP, carried: ['outbox-1'],
    }))
    mocks.readKeptWords.mockImplementation(() => ({
      'outbox-1': { note: 'lo que escribí sin red' },
      'outbox-2': { note: 'y otra vez sin red' },
    }))

    const joined = carryKeptWords(
      ENTRY,
      { note: 'lo que escribí sin red\n\ny otra vez sin red', ids: ['outbox-1', 'outbox-2'] },
      MOOD_WORDS,
    )
    await settle()

    expect(joined?.note).toBe('lo de esta mañana\n\nlo que escribí sin red\n\ny otra vez sin red')
    expect(mocks.keepEntryEditDraft.mock.calls[0]?.[1]).toMatchObject({ carried: ['outbox-1', 'outbox-2'] })
  })

  it('Given the joined page could not be stored, should keep the words where they were', async () => {
    mocks.keepEntryEditDraft.mockImplementation(async () => false)
    carryKeptWords(ENTRY, KEPT, MOOD_WORDS)
    await settle()

    expect(mocks.discardKeptWords).not.toHaveBeenCalled()
  })

  it("Given kept words today's page merely contains, should still join them where she can see them", async () => {
    const joined = carryKeptWords({ ...ENTRY, reflection: 'Estoy bien hoy.' }, { note: 'bien', ids: ['outbox-1'] }, MOOD_WORDS)
    await settle()

    expect(joined?.note).toBe('Estoy bien hoy.\n\nbien')
    expect(mocks.keepEntryEditDraft.mock.calls[0]?.[1]).toMatchObject({ note: 'Estoy bien hoy.\n\nbien' })
  })

  it("Given kept words that are exactly today's page, should leave the page as it was and the copy where it is", async () => {
    const joined = carryKeptWords(ENTRY, { note: ' lo de esta  mañana\n', ids: ['outbox-1'] }, MOOD_WORDS)
    await settle()

    expect(joined).toEqual({ note: 'lo de esta mañana', broughtFrom: 'lo de esta mañana'.length })
    expect(mocks.keepEntryEditDraft.mock.calls[0]?.[1]).toMatchObject({ note: 'lo de esta mañana', carried: ['outbox-1'] })
    expect(mocks.discardKeptWords).not.toHaveBeenCalled()
  })

  it('Given the mood and intensity she chose offline, should carry them onto the page so Save updates them', async () => {
    carryKeptWords(ENTRY, { ...KEPT, moment: { intensity: 2, descriptor: 'A gusto', moodSlot: 0 } }, MOOD_WORDS)
    await settle()

    expect(mocks.keepEntryEditDraft).toHaveBeenCalledWith('entry-today', {
      mood: 0,
      intensity: 1,
      note: 'lo de esta mañana\n\nlo que escribí sin red',
      step: WRITING_STEP,
      entry: ENTRY,
      carried: KEPT.ids,
    })
  })

  it('Given a kept mood with only its word, should find the mood by that word', async () => {
    carryKeptWords(ENTRY, { ...KEPT, moment: { intensity: 5, descriptor: 'mi palabra' } }, [...MOOD_WORDS, 'mi palabra'])
    await settle()

    expect(mocks.keepEntryEditDraft.mock.calls[0]?.[1]).toMatchObject({ mood: 4, intensity: 4 })
  })

  it("Given a kept mood whose word is not known, should keep today's mood and still carry her intensity", async () => {
    const baseline = editBaselineOf(ENTRY, { step: WRITING_STEP, fallbackMood: null, moodWords: MOOD_WORDS })
    carryKeptWords(ENTRY, { ...KEPT, moment: { intensity: 1, descriptor: 'zzz' } }, MOOD_WORDS)
    await settle()

    expect(mocks.keepEntryEditDraft.mock.calls[0]?.[1]).toMatchObject({ mood: baseline.mood, intensity: 0 })
  })

  it("Given words kept by an earlier build with no mood, should continue on today's mood and intensity", async () => {
    const baseline = editBaselineOf(ENTRY, { step: WRITING_STEP, fallbackMood: null, moodWords: MOOD_WORDS })
    carryKeptWords(ENTRY, KEPT, MOOD_WORDS)
    await settle()

    expect(mocks.keepEntryEditDraft.mock.calls[0]?.[1]).toMatchObject({ mood: baseline.mood, intensity: baseline.intensity })
  })

  it('Given a joined page longer than one page, should cut nothing', async () => {
    const long = { ...ENTRY, reflection: 's'.repeat(5000) }
    const joined = carryKeptWords(long, { note: 'n'.repeat(5000), ids: ['outbox-1'] }, MOOD_WORDS)
    await settle()

    expect(joined?.note).toHaveLength(10002)
    expect(mocks.keepEntryEditDraft.mock.calls[0]?.[1]).toMatchObject({ note: joined?.note })
  })
})
