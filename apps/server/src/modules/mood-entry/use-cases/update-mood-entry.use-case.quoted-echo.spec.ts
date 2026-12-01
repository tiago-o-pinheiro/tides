import { FormatRegistry } from '@sinclair/typebox'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const { moodEntryGetUniqueSpy, moodEntryUpdateSpy, releaseSpy, screenSelfHarmSpy } = vi.hoisted(() => ({
  moodEntryGetUniqueSpy: vi.fn(),
  moodEntryUpdateSpy: vi.fn(),
  releaseSpy: vi.fn(async () => 0),
  screenSelfHarmSpy: vi.fn<() => Promise<boolean | null>>(async () => false),
}))

vi.mock('../../insights/use-cases/release-quoted-echoes.use-case', () => ({
  ReleaseQuotedEchoesUseCase: class {
    execute = releaseSpy
  },
}))

vi.mock('../repositories/mood-entry.repository', () => ({
  MoodEntryInclude: { weatherSnapshot: true },
  MoodEntryRepository: class {
    getUnique = moodEntryGetUniqueSpy
    update = moodEntryUpdateSpy
  },
}))

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = async () => ({ aiReflectionsEnabled: true })
  },
}))

vi.mock('../../../services/weather/weather-cache', () => ({
  getCachedWeatherSnapshot: vi.fn(),
}))

vi.mock('../../../services/ai/moderation-client', () => ({
  screenSelfHarm: screenSelfHarmSpy,
}))

import { UpdateMoodEntryUseCase } from './update-mood-entry.use-case'

const NOW = new Date('2026-08-03T18:00:00.000Z')
const CAPTURED_AT = new Date('2026-08-03T09:00:00.000Z')
const DAY_RANGE = { from: '2026-08-03T00:00:00.000Z', to: '2026-08-04T00:00:00.000Z' }

const storedRow = {
  id: 'entry-1',
  userId: 'user-1',
  intensity: 3,
  moodSlot: 1,
  descriptor: 'sereno',
  reflection: 'No sé si llamarla o esperar a que se le pase.',
  capturedAt: CAPTURED_AT,
  localDayKey: '2026-08-03',
  moonPhase: null,
  moonSign: 'pisces',
  astroSnapshot: null,
  safetyFlag: false,
  createdAt: CAPTURED_AT,
  updatedAt: CAPTURED_AT,
  weatherSnapshot: null,
}

const run = (payload: Record<string, unknown>): Promise<unknown> =>
  new UpdateMoodEntryUseCase().execute('user-1', 'entry-1', payload, DAY_RANGE)

describe('[UpdateMoodEntryUseCase] a quoted sentence follows its entry', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    moodEntryGetUniqueSpy.mockReset().mockResolvedValue(storedRow)
    screenSelfHarmSpy.mockReset().mockResolvedValue(false)
    releaseSpy.mockReset().mockResolvedValue(0)
    moodEntryUpdateSpy
      .mockReset()
      .mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({ ...storedRow, ...data }))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a reflection edit, should hand the saved text and flag to the release', async () => {
    await run({ reflection: 'Al final la llamé.' })

    expect(releaseSpy).toHaveBeenCalledWith({
      userId: 'user-1',
      moodEntryId: 'entry-1',
      source: { reflection: 'Al final la llamé.', safetyFlag: false },
      log: undefined,
    })
  })

  it('Given an edit the screen flags, should hand the release the flag so the quote leaves', async () => {
    screenSelfHarmSpy.mockResolvedValue(true)

    await run({ reflection: 'Ya no puedo más.' })

    expect(releaseSpy).toHaveBeenCalledWith(
      expect.objectContaining({ source: { reflection: 'Ya no puedo más.', safetyFlag: true } }),
    )
  })

  it('Given an edit that leaves the reflection alone, should not look for quotes', async () => {
    await run({ intensity: 4 })

    expect(releaseSpy).not.toHaveBeenCalled()
  })

  it('Given the release fails, should still save the edit and return the entry', async () => {
    releaseSpy.mockRejectedValue(new Error('db down'))

    await expect(run({ reflection: 'Al final la llamé.' })).resolves.toMatchObject({ reflection: 'Al final la llamé.' })
  })
})
