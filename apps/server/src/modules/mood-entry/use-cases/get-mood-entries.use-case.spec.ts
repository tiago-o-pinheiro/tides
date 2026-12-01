import { FormatRegistry } from '@sinclair/typebox'
import { describe, it, expect, vi, beforeEach } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const { moodEntryGetManySpy } = vi.hoisted(() => ({
  moodEntryGetManySpy: vi.fn(),
}))

vi.mock('../repositories/mood-entry.repository', () => ({
  MoodEntryInclude: { weatherSnapshot: true },
  MoodEntryRepository: class {
    getMany = moodEntryGetManySpy
  },
}))

import { GetMoodEntriesUseCase } from './get-mood-entries.use-case'

const rowWith = (id: string, safetyFlag: boolean) => ({
  id,
  userId: 'user-1',
  intensity: 3,
  moodSlot: null,
  descriptor: 'steady',
  reflection: 'a calm day',
  capturedAt: new Date('2026-07-01T12:03:00.000Z'),
  moonPhase: null,
  moonSign: null,
  astroSnapshot: null,
  localDayKey: '2026-07-01',
  safetyFlag,
  createdAt: new Date('2026-07-01T12:03:05.000Z'),
  updatedAt: new Date('2026-07-01T12:03:05.000Z'),
  weatherSnapshot: null,
})

describe('[GetMoodEntriesUseCase] safetyFlag on the list wire', () => {
  beforeEach(() => {
    moodEntryGetManySpy.mockReset()
  })

  it('Given flagged and unflagged rows, should emit safetyFlag true only on the flagged one and omit the key on the other', async () => {
    moodEntryGetManySpy.mockResolvedValue([rowWith('entry-1', true), rowWith('entry-2', false)])

    const result = await new GetMoodEntriesUseCase().execute('user-1', {})

    expect(result[0]?.safetyFlag).toBe(true)
    expect(result[1]).toBeDefined()
    expect('safetyFlag' in (result[1] ?? {})).toBe(false)
  })
})
