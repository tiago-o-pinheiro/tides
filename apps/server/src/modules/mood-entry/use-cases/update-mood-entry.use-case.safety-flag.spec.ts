import { FormatRegistry } from '@sinclair/typebox'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const { moodEntryGetUniqueSpy, moodEntryUpdateSpy, screenSelfHarmSpy } = vi.hoisted(() => ({
  moodEntryGetUniqueSpy: vi.fn(),
  moodEntryUpdateSpy: vi.fn(),
  screenSelfHarmSpy: vi.fn<() => Promise<boolean | null>>(async () => false),
}))

vi.mock('../../insights/use-cases/release-quoted-echoes.use-case', () => ({
  ReleaseQuotedEchoesUseCase: class {
    execute = async () => 0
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

const DAY_RANGE = {
  from: '2026-08-03T00:00:00.000Z',
  to: '2026-08-04T00:00:00.000Z',
}

const entryRow = (overrides: Record<string, unknown> = {}) => ({
  id: 'entry-1',
  userId: 'user-1',
  intensity: 3,
  moodSlot: 1,
  descriptor: 'sereno',
  reflection: 'a quiet afternoon',
  capturedAt: CAPTURED_AT,
  localDayKey: '2026-08-03',
  moonPhase: null,
  moonSign: 'pisces',
  astroSnapshot: null,
  safetyFlag: false,
  createdAt: CAPTURED_AT,
  updatedAt: CAPTURED_AT,
  weatherSnapshot: null,
  ...overrides,
})

const updateData = () =>
  (moodEntryUpdateSpy.mock.calls[0]?.[0] as { data: Record<string, unknown> }).data

const run = (payload: Record<string, unknown>): Promise<unknown> =>
  new UpdateMoodEntryUseCase().execute('user-1', 'entry-1', payload, DAY_RANGE)

let storedRow = entryRow()

const givenStoredRow = (overrides: Record<string, unknown> = {}): void => {
  storedRow = entryRow(overrides)
  moodEntryGetUniqueSpy.mockResolvedValue(storedRow)
}

describe('[UpdateMoodEntryUseCase] self-harm screening on reflection edits', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    moodEntryGetUniqueSpy.mockReset()
    givenStoredRow()
    screenSelfHarmSpy.mockReset().mockResolvedValue(false)
    moodEntryUpdateSpy
      .mockReset()
      .mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
        ...storedRow,
        ...data,
        weatherSnapshot: null,
      }))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given an empty reflection edited into something concerning, should flag the entry and return safetyFlag true', async () => {
    screenSelfHarmSpy.mockResolvedValue(true)

    const result = (await run({ reflection: 'I want to disappear' })) as {
      safetyFlag?: boolean
    }

    expect(screenSelfHarmSpy).toHaveBeenCalledWith(
      'I want to disappear',
      expect.any(AbortSignal),
      undefined,
    )
    expect(updateData()).toMatchObject({ safetyFlag: true })
    expect(result.safetyFlag).toBe(true)
  })

  it('Given a benign reflection edit, should leave the flag false and omit it from the response', async () => {
    const result = (await run({ reflection: 'a calmer afternoon now' })) as {
      safetyFlag?: boolean
    }

    expect(updateData()).toMatchObject({ safetyFlag: false })
    expect('safetyFlag' in result).toBe(false)
  })

  it('Given a previously-flagged entry is edited to something benign, should clear the flag', async () => {
    givenStoredRow({ safetyFlag: true })

    await run({ reflection: 'it passed, I feel steadier' })

    expect(updateData()).toMatchObject({ safetyFlag: false })
  })

  it('Given a previously-flagged entry is edited down to an empty reflection, should clear the flag without screening', async () => {
    givenStoredRow({ safetyFlag: true })

    await run({ reflection: '' })

    expect(screenSelfHarmSpy).not.toHaveBeenCalled()
    expect(updateData()).toMatchObject({ safetyFlag: false })
  })

  it('Given the screening returns no verdict on an unflagged entry, should leave the flag out of the update', async () => {
    screenSelfHarmSpy.mockResolvedValue(null)

    const result = (await run({ reflection: 'a difficult day' })) as {
      safetyFlag?: boolean
    }

    expect(updateData()).not.toHaveProperty('safetyFlag')
    expect('safetyFlag' in result).toBe(false)
  })

  it('Given the screening returns no verdict on an already-flagged entry, should leave the raised flag untouched', async () => {
    givenStoredRow({ safetyFlag: true })
    screenSelfHarmSpy.mockResolvedValue(null)

    const result = (await run({ reflection: 'a difficult day' })) as {
      safetyFlag?: boolean
    }

    expect(updateData()).not.toHaveProperty('safetyFlag')
    expect(result.safetyFlag).toBe(true)
  })

  it('Given an update with no reflection field, should not call the screening provider', async () => {
    await run({ intensity: 4 })

    expect(screenSelfHarmSpy).not.toHaveBeenCalled()
    expect(updateData()).not.toHaveProperty('safetyFlag')
  })
})
