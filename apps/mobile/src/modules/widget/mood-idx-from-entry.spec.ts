import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { moodIdxFromEntry } from './mood-idx-from-entry'

type EntryOverrides = Partial<Models.MoodEntry> & { descriptor: string }

const entry = (over: EntryOverrides): Models.MoodEntry => ({
  id: 'e1',
  userId: 'u1',
  intensity: 3,
  reflection: '',
  capturedAt: '2026-08-01T09:00:00.000Z',
  createdAt: '2026-08-01T09:00:00.000Z',
  updatedAt: '2026-08-01T09:00:00.000Z',
  ...over,
})

describe('[moodIdxFromEntry]', () => {
  it('Given the English word for mood slot 0, should map through MOOD_WORD_COLOR_IDX rather than return the slot itself', () => {
    expect(moodIdxFromEntry(entry({ descriptor: 'bright' }))).toBe(4)
  })

  it('Given the English word for mood slot 1, should return its colour index', () => {
    expect(moodIdxFromEntry(entry({ descriptor: 'at ease' }))).toBe(3)
  })

  it('Given the Spanish word for mood slot 4, should resolve across locales, not only the device locale', () => {
    expect(moodIdxFromEntry(entry({ descriptor: 'triste' }))).toBe(1)
  })

  it('Given a legacy pre-catalogue descriptor, should still resolve via the legacy word map', () => {
    expect(moodIdxFromEntry(entry({ descriptor: 'weighed down' }))).toBe(1)
  })

  it('Given a descriptor matching no known word in any locale, should return null rather than a stale guess', () => {
    expect(moodIdxFromEntry(entry({ descriptor: 'a private sentence, not a word' }))).toBeNull()
  })

  it('Given a stored slot, should resolve from it even when the descriptor is unrecognisable — the slot is the language-free source of truth', () => {
    expect(moodIdxFromEntry(entry({ descriptor: 'not a catalogued word', moodSlot: 0 }))).toBe(4)
  })

  it('Given a slot that disagrees with the descriptor, should follow the slot', () => {
    expect(moodIdxFromEntry(entry({ descriptor: 'bright', moodSlot: 4 }))).toBe(1)
  })

  it('Given an empty descriptor, should return null', () => {
    expect(moodIdxFromEntry(entry({ descriptor: '' }))).toBeNull()
  })
})
