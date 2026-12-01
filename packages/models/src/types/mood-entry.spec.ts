import { FormatRegistry } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'
import { DREAM_TEXT_MAX_LENGTH } from './dream-entry'
import {
  CreateMoodEntryInput,
  MoodEntry,
  REFLECTION_MAX_LENGTH,
  UpdateMoodEntryInput,
} from './mood-entry'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const AT_LIMIT = 'a'.repeat(REFLECTION_MAX_LENGTH)
const OVER_LIMIT = 'a'.repeat(REFLECTION_MAX_LENGTH + 1)

const createInput = (reflection: string) => ({
  intensity: 3,
  descriptor: 'sereno',
  reflection,
  capturedAt: '2026-10-21T09:00:00.000Z',
  moonPhase: null,
})

const storedEntry = (reflection: string) => ({
  id: 'entry-1',
  userId: 'user-1',
  intensity: 3,
  descriptor: 'sereno',
  reflection,
  capturedAt: '2026-10-21T09:00:00.000Z',
  createdAt: '2026-10-21T09:00:00.000Z',
  updatedAt: '2026-10-21T09:00:00.000Z',
})

describe('[MoodEntry reflection limit]', () => {
  it('Given the 2026-10-20 trial, should hold 5,000 characters', () => {
    expect(REFLECTION_MAX_LENGTH).toBe(5000)
  })

  it('Given the dream text, should accept the server-first 5,000-character limit', () => {
    expect(DREAM_TEXT_MAX_LENGTH).toBe(5000)
  })

  it.each([
    ['CreateMoodEntryInput', CreateMoodEntryInput, createInput],
    ['UpdateMoodEntryInput', UpdateMoodEntryInput, (reflection: string) => ({ reflection })],
    ['MoodEntry', MoodEntry, storedEntry],
  ] as const)('Given %s, should take a reflection at the limit and refuse one over it', (_name, schema, build) => {
    expect(Value.Check(schema, build(AT_LIMIT))).toBe(true)
    expect(Value.Check(schema, build(OVER_LIMIT))).toBe(false)
  })
})

describe('[MoodEntry] a page saved with no mood', () => {
  it('Given words with no mood held, should accept the create the composer sends: an empty descriptor and no slot', () => {
    expect(Value.Check(CreateMoodEntryInput, { ...createInput('Lo que dejé para luego.'), descriptor: '' })).toBe(true)
  })

  it('Given the server stores it with no slot, should carry the mood-less entry back on the wire', () => {
    expect(Value.Check(MoodEntry, { ...storedEntry('Lo que dejé para luego.'), descriptor: '', moodSlot: null })).toBe(true)
  })
})
