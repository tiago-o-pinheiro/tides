import { FormatRegistry } from '@sinclair/typebox'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const { moodEntryGetUniqueSpy, moodEntryUpdateSpy, releaseSpy, screenSelfHarmSpy, refreshSpy, aiCompleteSpy } = vi.hoisted(() => ({
  refreshSpy: vi.fn(async () => undefined),
  aiCompleteSpy: vi.fn(),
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

vi.mock('../../day-page/use-cases/refresh-mention-spans', () => ({
  refreshMentionSpans: refreshSpy,
}))

vi.mock('../../../services/ai/ai-client', () => ({
  callAiRaw: aiCompleteSpy,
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

describe('[UpdateMoodEntryUseCase] label mention spans follow the edited text', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    refreshSpy.mockReset().mockResolvedValue(undefined)
    aiCompleteSpy.mockReset()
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

  it('Given a reflection edit, should refresh the mentions from the stored text without any AI call', async () => {
    await run({ reflection: 'Al final la llamé.' })

    expect(refreshSpy).toHaveBeenCalledWith({ moodEntryId: 'entry-1', log: undefined })
    expect(aiCompleteSpy).not.toHaveBeenCalled()
  })

  it('Given a blank reflection, should refresh the entry', async () => {
    await run({ reflection: '' })

    expect(refreshSpy).toHaveBeenCalledWith(expect.objectContaining({ moodEntryId: 'entry-1' }))
  })

  it('Given an edit the screen flags, should still refresh and not throw', async () => {
    screenSelfHarmSpy.mockResolvedValue(true)

    await expect(run({ reflection: 'Ya no puedo más.' })).resolves.toMatchObject({ safetyFlag: true })
    expect(refreshSpy).toHaveBeenCalled()
  })

  it('Given an edit that leaves the reflection alone, should not refresh', async () => {
    await run({ intensity: 4 })

    expect(refreshSpy).not.toHaveBeenCalled()
  })

  it('Given a refresh, should return the same entry the edit saved', async () => {
    const saved = await run({ reflection: 'Al final la llamé.' })

    expect(saved).toEqual(expect.objectContaining({ id: 'entry-1', reflection: 'Al final la llamé.' }))
  })
})
