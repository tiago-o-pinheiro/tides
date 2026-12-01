import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { moodSlotFromEntry } from './mood-slot-from-entry'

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

describe('[moodSlotFromEntry]', () => {
  it('Given a stored slot, should trust it over the descriptor — the slot is language-free, the descriptor is not', () => {
    expect(moodSlotFromEntry(entry({ descriptor: 'bright', moodSlot: 3 }))).toBe(3)
  })


  it('Given a null slot (the shape the server sends for older rows), should fall through to the descriptor rather than treat null as slot zero', () => {
    expect(moodSlotFromEntry(entry({ descriptor: 'triste', moodSlot: null }))).toBe(4)
  })

  it('Given a legacy pre-catalogue descriptor and no slot, should resolve through the legacy word map', () => {
    expect(moodSlotFromEntry(entry({ descriptor: 'weighed down' }))).toBe(4)
  })

  it('Given neither a slot nor a recognisable descriptor, should return null rather than guess', () => {
    expect(moodSlotFromEntry(entry({ descriptor: 'a private sentence' }))).toBeNull()
  })
})
