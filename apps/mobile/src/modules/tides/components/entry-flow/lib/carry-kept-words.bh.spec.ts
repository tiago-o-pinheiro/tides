import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  readEntryEditDraft: vi.fn((_entryId: string): unknown => null),
  keepEntryEditDraft: vi.fn(async (_entryId: string, _draft: unknown) => true),
  discardKeptWords: vi.fn(),
}))

vi.mock('../../../../../core/services/cache', () => ({
  readEntryEditDraft: mocks.readEntryEditDraft,
  keepEntryEditDraft: mocks.keepEntryEditDraft,
  discardKeptWords: mocks.discardKeptWords,
}))

import { carryKeptWords } from './carry-kept-words'

const MOOD_WORDS = ['A gusto', 'Tranquila', 'Bajo', 'Inquieta']
const ENTRY = {
  id: 'entry-today',
  intensity: 4,
  moodSlot: 2,
  descriptor: 'Bajo',
  reflection: 'Lo de esta mañana.',
} as Models.MoodEntry

const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('[carryKeptWords] BH: words she added to a save in flight', () => {
  beforeEach(() => {
    Object.values(mocks).forEach((mock) => mock.mockClear())
    mocks.readEntryEditDraft.mockImplementation(() => null)
    mocks.keepEntryEditDraft.mockImplementation(async () => true)
  })

  it("BH-4: Given kept words that begin with today's page because she wrote on while the first save was in flight, should bring only what follows the page rather than the page twice", async () => {
    const joined = carryKeptWords(
      ENTRY,
      { note: 'Lo de esta mañana.\n\nY lo de ahora.', ids: ['outbox-1'] },
      MOOD_WORDS,
    )
    await settle()

    expect(joined?.note).toBe('Lo de esta mañana.\n\nY lo de ahora.')
    expect(mocks.keepEntryEditDraft.mock.calls[0]?.[1]).toMatchObject({ note: 'Lo de esta mañana.\n\nY lo de ahora.' })
  })
})
