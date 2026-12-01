import { FormatRegistry } from '@sinclair/typebox'
import { describe, it, expect, vi, beforeEach } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const { moodEntryGetUniqueSpy } = vi.hoisted(() => ({
  moodEntryGetUniqueSpy: vi.fn(),
}))

vi.mock('../repositories/mood-entry.repository', () => ({
  MoodEntryInclude: { weatherSnapshot: true },
  MoodEntryRepository: class {
    getUnique = moodEntryGetUniqueSpy
  },
}))

import { GetMoodEntryUseCase } from './get-mood-entry.use-case'

const row = {
  id: 'entry-1',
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
  safetyFlag: false,
  createdAt: new Date('2026-07-01T12:03:05.000Z'),
  updatedAt: new Date('2026-07-01T12:03:05.000Z'),
  weatherSnapshot: null,
}

describe('[GetMoodEntryUseCase] single-entry ownership scoping', () => {
  beforeEach(() => {
    moodEntryGetUniqueSpy.mockReset()
  })

  it('Given the entry belongs to the requesting user, should return it encoded', async () => {
    moodEntryGetUniqueSpy.mockResolvedValue(row)

    const result = await new GetMoodEntryUseCase().execute('user-1', 'entry-1')

    expect(result.id).toBe('entry-1')
    expect(result.reflection).toBe('a calm day')
  })

  it('Given the entry belongs to a different user, should throw a NOT_FOUND domain error', async () => {
    moodEntryGetUniqueSpy.mockResolvedValue({ ...row, userId: 'someone-else' })

    await expect(new GetMoodEntryUseCase().execute('user-1', 'entry-1')).rejects.toMatchObject({
      code: 'NOT_FOUND',
      statusCode: 404,
    })
  })

  it('Given no entry exists for that id, should throw a NOT_FOUND domain error', async () => {
    moodEntryGetUniqueSpy.mockResolvedValue(null)

    await expect(new GetMoodEntryUseCase().execute('user-1', 'missing')).rejects.toMatchObject({
      code: 'NOT_FOUND',
      statusCode: 404,
    })
  })
})
