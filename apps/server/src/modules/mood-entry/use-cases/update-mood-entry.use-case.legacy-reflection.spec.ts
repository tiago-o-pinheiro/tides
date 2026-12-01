import { FormatRegistry } from '@sinclair/typebox'
import type { FastifyBaseLogger } from 'fastify'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { REFLECTION_MAX_LENGTH } from '@tides/models'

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
import { LEGACY_REFLECTION_MAX_LENGTH } from './_legacy-reflection'

const NOW = new Date('2026-10-21T18:00:00.000Z')
const CAPTURED_AT = new Date('2026-10-21T09:00:00.000Z')
const DAY_RANGE = { from: '2026-10-21T00:00:00.000Z', to: '2026-10-22T00:00:00.000Z' }

const LONG_REFLECTION = 'Hoy acepté otra vez para no tener la conversación. '
  .repeat(120)
  .slice(0, REFLECTION_MAX_LENGTH)
const SHIPPED_BUILD_CUT = LONG_REFLECTION.slice(0, LEGACY_REFLECTION_MAX_LENGTH)
const SHORT_REFLECTION = 'a quiet afternoon'

const entryRow = (overrides: Record<string, unknown> = {}) => ({
  id: 'entry-1',
  userId: 'user-1',
  intensity: 3,
  moodSlot: 1,
  descriptor: 'sereno',
  reflection: LONG_REFLECTION,
  capturedAt: CAPTURED_AT,
  localDayKey: '2026-10-21',
  moonPhase: null,
  moonSign: null,
  astroSnapshot: null,
  safetyFlag: false,
  createdAt: CAPTURED_AT,
  updatedAt: CAPTURED_AT,
  weatherSnapshot: null,
  ...overrides,
})

let storedRow = entryRow()

const givenStoredRow = (overrides: Record<string, unknown> = {}): void => {
  storedRow = entryRow(overrides)
  moodEntryGetUniqueSpy.mockResolvedValue(storedRow)
}

const updateData = () =>
  (moodEntryUpdateSpy.mock.calls[0]?.[0] as { data: Record<string, unknown> }).data

const fromShippedBuild = (payload: Record<string, unknown>, log?: FastifyBaseLogger) =>
  new UpdateMoodEntryUseCase().execute('user-1', 'entry-1', payload, DAY_RANGE, log, false) as Promise<{
    reflection: string
    safetyFlag?: boolean
  }>

const fromNewBuild = (payload: Record<string, unknown>) =>
  new UpdateMoodEntryUseCase().execute('user-1', 'entry-1', payload, DAY_RANGE, undefined, true) as Promise<{
    reflection: string
  }>

describe('[UpdateMoodEntryUseCase] a shipped build re-saving a reflection it could only hold in part', () => {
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

  it('Given a shipped build changing only the mood of a long entry, should save the mood and keep the whole text', async () => {
    const result = await fromShippedBuild({
      intensity: 4,
      descriptor: 'inquieto',
      reflection: SHIPPED_BUILD_CUT,
    })

    expect(updateData()).toMatchObject({ intensity: 4, descriptor: 'inquieto' })
    expect(updateData()).not.toHaveProperty('reflection')
    expect(result.reflection).toBe(LONG_REFLECTION)
  })

  it('Given the cut a new build would send, should keep the whole text too', async () => {
    const result = await fromNewBuild({ intensity: 2, reflection: SHIPPED_BUILD_CUT })

    expect(updateData()).not.toHaveProperty('reflection')
    expect(result.reflection).toBe(LONG_REFLECTION)
  })

  it('Given a cut that stopped one short of a surrogate pair, should keep the whole text', async () => {
    const straddling = `${'a'.repeat(LEGACY_REFLECTION_MAX_LENGTH - 1)}🌙${'b'.repeat(800)}`
    givenStoredRow({ reflection: straddling })

    const result = await fromShippedBuild({
      intensity: 2,
      reflection: straddling.slice(0, LEGACY_REFLECTION_MAX_LENGTH - 1),
    })

    expect(updateData()).not.toHaveProperty('reflection')
    expect(result.reflection).toBe(straddling)
  })

  it('Given a shipped build editing the start it could see, should keep the whole text rather than cut it', async () => {
    const editedHead = `Hoy dije que no. ${SHIPPED_BUILD_CUT.slice(17)}`

    const result = await fromShippedBuild({ intensity: 3, reflection: editedHead })

    expect(updateData()).not.toHaveProperty('reflection')
    expect(result.reflection).toBe(LONG_REFLECTION)
  })

  it('Given a kept cut, should neither screen the cut text nor touch a raised safety flag', async () => {
    givenStoredRow({ safetyFlag: true })

    const result = await fromShippedBuild({ intensity: 3, reflection: SHIPPED_BUILD_CUT })

    expect(screenSelfHarmSpy).not.toHaveBeenCalled()
    expect(updateData()).not.toHaveProperty('safetyFlag')
    expect(result.safetyFlag).toBe(true)
  })

  it('Given a kept cut, should log the lengths and never the text', async () => {
    const info = vi.fn()
    const log = { info, warn: vi.fn() } as unknown as FastifyBaseLogger

    await fromShippedBuild({ intensity: 3, reflection: SHIPPED_BUILD_CUT }, log)

    expect(info).toHaveBeenCalledWith(
      {
        event: 'mood-entry.reflection.legacy-cut-kept',
        storedLength: LONG_REFLECTION.length,
        incomingLength: SHIPPED_BUILD_CUT.length,
      },
      expect.any(String),
    )
    expect(JSON.stringify(info.mock.calls)).not.toContain(SHIPPED_BUILD_CUT.slice(0, 40))
  })

  it('Given a new build rewriting a long entry, should save and screen the new text', async () => {
    const rewritten = 'Al final hablé con ella y fue más fácil de lo que pensaba. '
      .repeat(80)
      .slice(0, REFLECTION_MAX_LENGTH)

    const result = await fromNewBuild({ reflection: rewritten })

    expect(updateData()).toMatchObject({ reflection: rewritten, safetyFlag: false })
    expect(screenSelfHarmSpy).toHaveBeenCalledWith(rewritten, expect.any(AbortSignal), undefined)
    expect(result.reflection).toBe(rewritten)
  })

  it('Given a new build shortening a long entry to a few words, should save the short text', async () => {
    const result = await fromNewBuild({ reflection: SHORT_REFLECTION })

    expect(updateData()).toMatchObject({ reflection: SHORT_REFLECTION })
    expect(result.reflection).toBe(SHORT_REFLECTION)
  })

  it('Given a new build trimming a long entry to a prefix it typed down to, should save that prefix', async () => {
    const trimmed = LONG_REFLECTION.slice(0, 1200)

    await fromNewBuild({ reflection: trimmed })

    expect(updateData()).toMatchObject({ reflection: trimmed })
  })

  it('Given any build sending more than a shipped build can hold, should save it as written', async () => {
    const longer = LONG_REFLECTION.slice(0, 800)

    await fromShippedBuild({ reflection: longer })

    expect(updateData()).toMatchObject({ reflection: longer })
  })
})

describe('[UpdateMoodEntryUseCase] a short entry under the guard', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    moodEntryGetUniqueSpy.mockReset()
    givenStoredRow({ reflection: SHORT_REFLECTION })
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

  it.each([
    ['a shipped build', fromShippedBuild],
    ['a new build', fromNewBuild],
  ])('Given %s editing a short entry, should save and screen the edit exactly as before', async (_label, send) => {
    const result = await send({ reflection: 'a calmer evening' })

    expect(updateData()).toMatchObject({ reflection: 'a calmer evening', safetyFlag: false })
    expect(screenSelfHarmSpy).toHaveBeenCalledTimes(1)
    expect(result.reflection).toBe('a calmer evening')
  })

  it('Given a shipped build clearing a short entry, should clear it', async () => {
    await fromShippedBuild({ reflection: '' })

    expect(updateData()).toMatchObject({ reflection: '', safetyFlag: false })
  })

  it('Given a stored reflection of exactly the shipped limit, should let a shipped build replace it', async () => {
    givenStoredRow({ reflection: 'c'.repeat(LEGACY_REFLECTION_MAX_LENGTH) })

    await fromShippedBuild({ reflection: 'c'.repeat(LEGACY_REFLECTION_MAX_LENGTH - 1) })

    expect(updateData()).toMatchObject({ reflection: 'c'.repeat(LEGACY_REFLECTION_MAX_LENGTH - 1) })
  })
})
