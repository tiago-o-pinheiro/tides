import { FormatRegistry } from '@sinclair/typebox'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const { moodEntryGetUniqueSpy, moodEntryUpdateSpy } = vi.hoisted(() => ({
  moodEntryGetUniqueSpy: vi.fn(),
  moodEntryUpdateSpy: vi.fn(),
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

import { UpdateMoodEntryUseCase } from './update-mood-entry.use-case'

const NOW = new Date('2026-08-03T18:00:00.000Z')
const CAPTURED_AT = new Date('2026-08-03T09:00:00.000Z')

const DAY_RANGE = {
  from: '2026-08-03T00:00:00.000Z',
  to: '2026-08-04T00:00:00.000Z',
}

const flaggedRow = {
  id: 'entry-1',
  userId: 'user-1',
  intensity: 3,
  moodSlot: 1,
  descriptor: 'sereno',
  reflection: 'I want to disappear',
  capturedAt: CAPTURED_AT,
  localDayKey: '2026-08-03',
  moonPhase: null,
  moonSign: 'pisces',
  astroSnapshot: null,
  safetyFlag: true,
  createdAt: CAPTURED_AT,
  updatedAt: CAPTURED_AT,
  weatherSnapshot: null,
}

const updateData = () =>
  (moodEntryUpdateSpy.mock.calls[0]?.[0] as { data: Record<string, unknown> }).data

const editFlaggedEntry = (): Promise<unknown> =>
  new UpdateMoodEntryUseCase().execute(
    'user-1',
    'entry-1',
    { reflection: 'still a heavy day, but I am here' },
    DAY_RANGE,
  )

const respondWith = (body: unknown, ok = true): void => {
  globalThis.fetch = vi.fn(
    async () => ({ ok, json: async () => body }) as unknown as Response,
  ) as unknown as typeof fetch
}

const originalFetch = globalThis.fetch
const originalKey = process.env['OPENAI_API_KEY']

describe('[UpdateMoodEntryUseCase] a raised safety flag under a moderation outage', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    process.env['OPENAI_API_KEY'] = 'test-key'
    moodEntryGetUniqueSpy.mockReset().mockResolvedValue(flaggedRow)
    moodEntryUpdateSpy
      .mockReset()
      .mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
        ...flaggedRow,
        ...data,
        weatherSnapshot: null,
      }))
  })

  afterEach(() => {
    vi.useRealTimers()
    globalThis.fetch = originalFetch
    if (originalKey === undefined) delete process.env['OPENAI_API_KEY']
    else process.env['OPENAI_API_KEY'] = originalKey
    vi.restoreAllMocks()
  })

  it('Given the moderation call times out, should leave the raised flag untouched', async () => {
    globalThis.fetch = vi.fn(async () => {
      const error = new Error('The operation timed out')
      error.name = 'TimeoutError'
      throw error
    }) as unknown as typeof fetch

    const result = (await editFlaggedEntry()) as { safetyFlag?: boolean }

    expect(updateData()).not.toHaveProperty('safetyFlag')
    expect(result.safetyFlag).toBe(true)
  })

  it('Given the moderation endpoint answers non-OK, should leave the raised flag untouched', async () => {
    respondWith({ error: 'rate limited' }, false)

    const result = (await editFlaggedEntry()) as { safetyFlag?: boolean }

    expect(updateData()).not.toHaveProperty('safetyFlag')
    expect(result.safetyFlag).toBe(true)
  })

  it('Given no OpenAI key is configured, should leave the raised flag untouched', async () => {
    delete process.env['OPENAI_API_KEY']
    const fetchSpy = vi.fn()
    globalThis.fetch = fetchSpy as unknown as typeof fetch

    const result = (await editFlaggedEntry()) as { safetyFlag?: boolean }

    expect(fetchSpy).not.toHaveBeenCalled()
    expect(updateData()).not.toHaveProperty('safetyFlag')
    expect(result.safetyFlag).toBe(true)
  })

  it('Given the moderation call completes and reads the edited text as clean, should clear the flag', async () => {
    respondWith({ results: [{ categories: { 'self-harm': false } }] })

    const result = (await editFlaggedEntry()) as { safetyFlag?: boolean }

    expect(updateData()).toMatchObject({ safetyFlag: false })
    expect('safetyFlag' in result).toBe(false)
  })
})
