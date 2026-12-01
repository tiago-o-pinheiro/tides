import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  readEntry: vi.fn((_entryId: string): unknown => null),
  readEntries: vi.fn((): ReadonlyArray<readonly [string, unknown]> => []),
  keepEntry: vi.fn(async (_entryId: string, _draft: unknown, _scope?: unknown) => true),
  discardEntry: vi.fn(),
  readNew: vi.fn(() => null),
  keepNew: vi.fn(),
  discardNew: vi.fn(),
  discardKept: vi.fn(async (_ids: readonly string[]) => true),
  setAsideIfStranded: vi.fn(async (_entryId: string, _now: Date) => {}),
}))

vi.mock('../../../../../core/services/cache', () => ({
  readEntryEditDraft: mocks.readEntry,
  readEntryEditDrafts: mocks.readEntries,
  keepEntryEditDraft: mocks.keepEntry,
  discardEntryEditDraft: mocks.discardEntry,
  readNewEntryDraft: mocks.readNew,
  keepNewEntryDraft: mocks.keepNew,
  discardNewEntryDrafts: mocks.discardNew,
  discardKeptWords: mocks.discardKept,
}))

vi.mock('../../../lib/daily-beats', () => ({
  localDayKeyNow: () => new Date().toISOString().slice(0, 10),
}))

vi.mock('../../../lib/stranded-pages', () => ({
  setAsideEditDraftIfStranded: mocks.setAsideIfStranded,
}))

import {
  discardComposerDraft,
  keepComposerDraft,
  readComposerDraft,
  readTodaysKeptPage,
  settleCarriedWords,
} from './composer-draft-store'

const DRAFT = { mood: 1, intensity: 2, note: 'half a thought', step: 2 as const }
const ENTRY = {
  id: 'entry-1',
  capturedAt: '2026-10-25T08:00:00.000Z',
  reflection: 'the sea',
  intensity: 3,
  descriptor: 'Bien',
} as Models.MoodEntry
const NOTHING: readonly string[] = []
const NEW_ENTRY = { entry: null, carriesNewEntryDraft: false, carried: NOTHING }
const EDIT = { entry: ENTRY, carriesNewEntryDraft: false, carried: NOTHING }
const JOINED = { entry: ENTRY, carriesNewEntryDraft: true, carried: NOTHING }

const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-10-25T12:00:00.000Z'))
  Object.values(mocks).forEach((mock) => mock.mockClear())
  mocks.readEntries.mockImplementation(() => [])
})

afterEach(() => {
  vi.useRealTimers()
})

describe('[composerDraftStore]', () => {
  it('Given a new entry, should read the latest new-entry draft whatever the day, and keep it under the day it was left', () => {
    readComposerDraft(null)
    keepComposerDraft(NEW_ENTRY, DRAFT)
    discardComposerDraft(NEW_ENTRY)

    expect(mocks.readNew).toHaveBeenCalledWith()
    expect(mocks.keepNew).toHaveBeenCalledWith('2026-10-25', DRAFT)
    expect(mocks.discardNew).toHaveBeenCalledTimes(1)
    expect(mocks.readEntry).not.toHaveBeenCalled()
  })

  it('Given words kept after midnight, should keep them under the day they were kept on', () => {
    vi.setSystemTime(new Date('2026-10-26T12:00:00.000Z'))

    keepComposerDraft(NEW_ENTRY, DRAFT)

    expect(mocks.keepNew).toHaveBeenCalledWith('2026-10-26', DRAFT)
  })

  it('Given a new page kept while its save is in flight, should mark the draft as being saved', () => {
    keepComposerDraft(NEW_ENTRY, DRAFT, { committing: true })

    expect(mocks.keepNew).toHaveBeenCalledWith('2026-10-25', { ...DRAFT, committing: true })
  })

  it('Given a save submitted before midnight and kept after it, should keep the page under the day it was submitted for', () => {
    vi.setSystemTime(new Date('2026-10-26T12:00:00.000Z'))

    keepComposerDraft(NEW_ENTRY, DRAFT, { committing: true, submittedDayKey: '2026-10-25' })

    expect(mocks.keepNew).toHaveBeenCalledWith('2026-10-25', { ...DRAFT, committing: true })
  })

  it('Given an edit, should read, keep and drop the draft under the entry id, keeping the entry it was written on', async () => {
    readComposerDraft('entry-1')
    keepComposerDraft(EDIT, DRAFT, { committing: true })
    discardComposerDraft(EDIT)
    await settle()

    expect(mocks.readEntry).toHaveBeenCalledWith('entry-1')
    expect(mocks.keepEntry).toHaveBeenCalledWith('entry-1', { ...DRAFT, entry: ENTRY }, { carriesNewEntryDraft: false })
    expect(mocks.discardEntry).toHaveBeenCalledWith('entry-1', { carriesNewEntryDraft: false })
    expect(mocks.readNew).not.toHaveBeenCalled()
  })

  it('Given an edit kept on the phone, should then look whether its day has already closed', async () => {
    keepComposerDraft(EDIT, DRAFT)
    await settle()

    expect(mocks.setAsideIfStranded).toHaveBeenCalledWith('entry-1', expect.any(Date))
  })

  it('Given an edit the phone could not store, should not set anything aside', async () => {
    mocks.keepEntry.mockImplementationOnce(async () => false)

    keepComposerDraft(EDIT, DRAFT)
    await settle()

    expect(mocks.setAsideIfStranded).not.toHaveBeenCalled()
  })

  it('Given a page carrying kept words, should keep the record of what it carries', () => {
    keepComposerDraft({ ...EDIT, carried: ['kept-1'] }, DRAFT)

    expect(mocks.keepEntry).toHaveBeenCalledWith(
      'entry-1',
      { ...DRAFT, entry: ENTRY, carried: ['kept-1'] },
      { carriesNewEntryDraft: false },
    )
  })

  it("Given a new entry joined to today's saved entry, should keep and drop it with the new-entry draft it carries", () => {
    keepComposerDraft(JOINED, DRAFT)
    discardComposerDraft(JOINED)

    expect(mocks.keepEntry).toHaveBeenCalledWith('entry-1', { ...DRAFT, entry: ENTRY }, { carriesNewEntryDraft: true })
    expect(mocks.discardEntry).toHaveBeenCalledWith('entry-1', { carriesNewEntryDraft: true })
    expect(mocks.keepNew).not.toHaveBeenCalled()
  })
})

describe('[readTodaysKeptPage]', () => {
  it("Given a page kept on today's entry, should offer it with the entry it belongs to", () => {
    const kept = { ...DRAFT, entry: ENTRY }
    mocks.readEntries.mockImplementation(() => [['entry-1', kept]])

    expect(readTodaysKeptPage(new Date())).toEqual({ entry: ENTRY, draft: kept })
  })

  it("Given a page kept on yesterday's entry, or one written by an earlier build, should offer nothing", () => {
    mocks.readEntries.mockImplementation(() => [
      ['entry-0', { ...DRAFT, entry: { ...ENTRY, id: 'entry-0', capturedAt: '2026-10-24T08:00:00.000Z' } }],
      ['entry-1', DRAFT],
    ])

    expect(readTodaysKeptPage(new Date())).toBeNull()
  })
})

describe('[settleCarriedWords]', () => {
  it('Given a saved page that carried kept words, should let the kept copy go', () => {
    settleCarriedWords(['kept-1'])

    expect(mocks.discardKept).toHaveBeenCalledWith(['kept-1'])
  })

  it('Given a saved page that carried nothing, should touch nothing', () => {
    settleCarriedWords([])

    expect(mocks.discardKept).not.toHaveBeenCalled()
  })
})
