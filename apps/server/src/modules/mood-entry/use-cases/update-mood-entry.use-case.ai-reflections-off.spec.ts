import { FormatRegistry } from '@sinclair/typebox'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const { moodEntryGetUniqueSpy, moodEntryUpdateSpy, userGetUniqueSpy, screenSelfHarmSpy } =
  vi.hoisted(() => ({
    moodEntryGetUniqueSpy: vi.fn(),
    moodEntryUpdateSpy: vi.fn(),
    userGetUniqueSpy: vi.fn(),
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
    getUnique = userGetUniqueSpy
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

describe('[UpdateMoodEntryUseCase] editing a reflection with AI reflections off', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    moodEntryGetUniqueSpy.mockReset()
    givenStoredRow()
    userGetUniqueSpy.mockReset().mockResolvedValue({ aiReflectionsEnabled: false })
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

  it('Given the switch is off, should never send the edited reflection to the screening provider', async () => {
    await run({ reflection: 'I want to disappear' })

    expect(screenSelfHarmSpy).not.toHaveBeenCalled()
  })

  it('Given the switch is off, should still persist the edited reflection', async () => {
    await run({ reflection: 'a calmer afternoon now' })

    expect(updateData()).toMatchObject({ reflection: 'a calmer afternoon now' })
  })

  it('Given the switch is off and the entry is already flagged, should leave the raised flag untouched', async () => {
    givenStoredRow({ safetyFlag: true })

    const result = (await run({ reflection: 'still a heavy day, but I am here' })) as {
      safetyFlag?: boolean
    }

    expect(updateData()).not.toHaveProperty('safetyFlag')
    expect(result.safetyFlag).toBe(true)
  })

  it('Given the switch is off and an unflagged entry is edited, should not write safetyFlag at all', async () => {
    await run({ reflection: 'a quieter evening' })

    expect(updateData()).not.toHaveProperty('safetyFlag')
  })

  it('Given the switch is off and the reflection is emptied, should leave the stored flag untouched', async () => {
    givenStoredRow({ safetyFlag: true })

    const result = (await run({ reflection: '' })) as { safetyFlag?: boolean }

    expect(screenSelfHarmSpy).not.toHaveBeenCalled()
    expect(updateData()).not.toHaveProperty('safetyFlag')
    expect(result.safetyFlag).toBe(true)
  })

  it('Given the switch is on, should screen the edited reflection exactly as before', async () => {
    userGetUniqueSpy.mockResolvedValue({ aiReflectionsEnabled: true })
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

  it('Given a user record that predates the column, should screen as if the switch were on', async () => {
    userGetUniqueSpy.mockResolvedValue(null)

    await run({ reflection: 'a difficult day' })

    expect(screenSelfHarmSpy).toHaveBeenCalled()
  })

  it('Given an update carrying no reflection, should not read the user at all', async () => {
    await run({ intensity: 4 })

    expect(userGetUniqueSpy).not.toHaveBeenCalled()
    expect(screenSelfHarmSpy).not.toHaveBeenCalled()
  })

  it('Given the switch is read, should select only the one column it needs', async () => {
    await run({ reflection: 'a quieter evening' })

    expect(userGetUniqueSpy).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      select: { aiReflectionsEnabled: true },
    })
  })
})
