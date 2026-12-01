import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { Prisma } from '@prisma/client'

const insightGetOneMock = vi.fn()
const insightCreateMock = vi.fn()
const moodGetManyMock = vi.fn()
const userGetUniqueMock = vi.fn()
const getInsightWithRetryMock = vi.fn()
const buildCannedFallbackMock = vi.fn()

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getOne = insightGetOneMock
    create = insightCreateMock
  },
}))

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    getMany = moodGetManyMock
  },
}))

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = userGetUniqueMock
  },
}))

vi.mock('./_ai-retry', () => ({
  getInsightWithRetry: getInsightWithRetryMock,
}))

vi.mock('../../../services/ai/canned-fallback', () => ({
  buildCannedFallback: buildCannedFallbackMock,
}))

vi.mock('./assemble-mindset-tokens', () => ({
  assembleMindsetTokens: () => ({
    lifeArea: 'inner-weather',
    moonTheme: 'tending',
    phaseTone: 'waning',
  }),
}))

const { DispatchWeeklyIfDueUseCase } = await import('./dispatch-weekly-if-due.use-case')
const { buildWeeklyPrompt } = await import('../../../services/ai/build-prompt')

const NOW = new Date('2026-07-22T10:00:00.000Z')
const COMPLETED_WINDOW_KEY = '2026-07-13'
const COMPLETED_WINDOW_MONDAY = '2026-07-13'
const COMPLETED_WINDOW_SUNDAY = '2026-07-19'
const MADRID = { locationLat: 40.4168, locationLng: -3.7038 }
const NEW_YORK = { locationLat: 40.7128, locationLng: -74.006 }

const userContext = {
  natalChart: null,
  birthDate: null,
  birthTime: null,
  birthPlaceLat: null,
  birthPlaceLng: null,
}

const input = (overrides: Record<string, unknown> = {}) => ({
  userId: 'user-1',
  locale: 'es' as const,
  userContext,
  isPremium: true,
  lens: 'gestalt' as const,
  locationLat: null,
  locationLng: null,
  ...overrides,
})

const entryRow = (overrides: Record<string, unknown> = {}) => ({
  id: 'entry-1',
  intensity: 3,
  moodSlot: 2,
  descriptor: 'steady',
  reflection: 'a quiet day',
  capturedAt: new Date('2026-07-15T09:00:00.000Z'),
  moonPhase: null,
  astroSnapshot: null,
  weatherSnapshot: null,
  ...overrides,
})

const weeklyPromptSentToModel = (): string =>
  buildWeeklyPrompt(getInsightWithRetryMock.mock.calls[0]?.[0].weekly)

describe('[DispatchWeeklyIfDueUseCase]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    insightGetOneMock.mockReset()
    insightCreateMock.mockReset()
    moodGetManyMock.mockReset()
    userGetUniqueMock.mockReset()
    getInsightWithRetryMock.mockReset()
    buildCannedFallbackMock.mockReset()
    insightGetOneMock.mockResolvedValue(null)
    userGetUniqueMock.mockResolvedValue({ aiReflectionsEnabled: true })
    insightCreateMock.mockResolvedValue({ id: 'weekly-1' })
    moodGetManyMock.mockResolvedValue([
      entryRow({ id: 'entry-2', capturedAt: new Date('2026-07-16T09:00:00.000Z') }),
      entryRow(),
    ])
    getInsightWithRetryMock.mockResolvedValue({ title: 'La semana', body: 'Cuerpo' })
    buildCannedFallbackMock.mockReturnValue({ title: 'Canned', body: 'Canned body' })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a free user, should never spend an OpenAI call or write a row', async () => {
    await new DispatchWeeklyIfDueUseCase().execute(input({ isPremium: false }))

    expect(moodGetManyMock).not.toHaveBeenCalled()
    expect(getInsightWithRetryMock).not.toHaveBeenCalled()
    expect(insightCreateMock).not.toHaveBeenCalled()
  })

  it('Given a user who turned AI reflections off, should never read their week or hand it to the provider', async () => {
    userGetUniqueMock.mockResolvedValue({ aiReflectionsEnabled: false })

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(moodGetManyMock).not.toHaveBeenCalled()
    expect(getInsightWithRetryMock).not.toHaveBeenCalled()
    expect(buildCannedFallbackMock).not.toHaveBeenCalled()
    expect(insightCreateMock).not.toHaveBeenCalled()
  })

  it('Given a caller that would otherwise dispatch, should read the toggle from the user row rather than from its arguments', async () => {
    userGetUniqueMock.mockResolvedValue({ aiReflectionsEnabled: false })

    await new DispatchWeeklyIfDueUseCase().execute(
      input({ ...MADRID, clientTimeZone: 'Europe/Madrid' }),
    )

    expect(userGetUniqueMock).toHaveBeenCalledWith({
      where: { id: 'user-1' },
      select: { aiReflectionsEnabled: true },
    })
    expect(getInsightWithRetryMock).not.toHaveBeenCalled()
  })

  it('Given a user row that cannot be found, should treat AI reflections as on, matching the column default', async () => {
    userGetUniqueMock.mockResolvedValue(null)

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(getInsightWithRetryMock).toHaveBeenCalledTimes(1)
  })

  it('Given a user who left AI reflections on, should dispatch as before', async () => {
    userGetUniqueMock.mockResolvedValue({ aiReflectionsEnabled: true })

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(getInsightWithRetryMock).toHaveBeenCalledTimes(1)
    expect(insightCreateMock).toHaveBeenCalledTimes(1)
  })

  describe('a mid-week switch of the AI reflections toggle', () => {
    const day = (isoDay: number, reflection: string) =>
      entryRow({
        id: `entry-${isoDay}`,
        reflection,
        capturedAt: new Date(`2026-07-${isoDay}T09:00:00.000Z`),
      })

    const SENT = ['entry-19', 'entry-18', 'entry-17', 'entry-14', 'entry-13']

    const weekAsWritten = [
      day(19, 'SUNDAY-SENT'),
      day(18, 'SATURDAY-SENT'),
      day(17, 'FRIDAY-SENT'),
      day(16, 'THURSDAY-WITHHELD'),
      day(15, 'WEDNESDAY-WITHHELD'),
      day(14, 'TUESDAY-SENT'),
      day(13, 'MONDAY-SENT'),
    ]

    // Stands in for what Postgres does with the relation filter: a withheld
    // entry has no daily InsightItem, so it is returned only by a query that
    // does not ask for one.
    const databaseHolding = (
      week: ReturnType<typeof day>[],
      sentIds: readonly string[],
    ): ((args: { where: Record<string, unknown> }) => Promise<unknown[]>) => {
      return async ({ where }) => {
        const asksForASentEntry =
          (where.insightItems as { some?: { cadence?: string } } | undefined)?.some?.cadence ===
          'daily'
        return week.filter((entry) => !asksForASentEntry || sentIds.includes(entry.id))
      }
    }

    beforeEach(() => {
      moodGetManyMock.mockImplementation(databaseHolding(weekAsWritten, SENT))
    })

    it('Given a week whose middle days were written while the toggle was off, should hand the provider the sent days and not one word of the withheld ones', async () => {
      await new DispatchWeeklyIfDueUseCase().execute(input())

      const prompt = weeklyPromptSentToModel()
      expect(prompt).not.toContain('WITHHELD')
      expect(prompt).toContain('MONDAY-SENT')
      expect(prompt).toContain('SUNDAY-SENT')
    })

    it('Given the week query, should scope the discriminator to the user so it rides the (userId, cadence) index', async () => {
      await new DispatchWeeklyIfDueUseCase().execute(input())

      expect(moodGetManyMock.mock.calls[0]?.[0]?.where).toMatchObject({
        insightItems: { some: { cadence: 'daily', userId: 'user-1' } },
      })
    })

    it('Given the digest is counted, should count only the days that were sent', async () => {
      await new DispatchWeeklyIfDueUseCase().execute(input())

      expect(getInsightWithRetryMock.mock.calls[0]?.[0].weekly).toMatchObject({
        daysWithEntries: 5,
      })
      expect(insightCreateMock.mock.calls[0]?.[0]?.data?.contextJson).toMatchObject({
        entryCount: 5,
      })
    })

    it('Given a week where all but one day was withheld, should stay silent rather than digest the one day that is left', async () => {
      moodGetManyMock.mockImplementation(databaseHolding(weekAsWritten, ['entry-13']))

      await new DispatchWeeklyIfDueUseCase().execute(input())

      expect(getInsightWithRetryMock).not.toHaveBeenCalled()
      expect(insightCreateMock).not.toHaveBeenCalled()
    })
  })

  it('Given a weekly already stored for the completed window, should skip without regenerating', async () => {
    insightGetOneMock.mockResolvedValue({ id: 'already-here' })

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(getInsightWithRetryMock).not.toHaveBeenCalled()
    expect(insightCreateMock).not.toHaveBeenCalled()
  })

  it('Given no entries in the completed week, should stay silent — no AI call, no row', async () => {
    moodGetManyMock.mockResolvedValue([])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(getInsightWithRetryMock).not.toHaveBeenCalled()
    expect(insightCreateMock).not.toHaveBeenCalled()
  })

  it('Given a single entry in the completed week, should stay silent — one day is not a week', async () => {
    moodGetManyMock.mockResolvedValue([entryRow()])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(getInsightWithRetryMock).not.toHaveBeenCalled()
    expect(insightCreateMock).not.toHaveBeenCalled()
  })

  it('Given exactly two entries in the completed week, should generate — two is the minimum, not the floor below it', async () => {
    moodGetManyMock.mockResolvedValue([
      entryRow({ id: 'b', capturedAt: new Date('2026-07-16T09:00:00.000Z') }),
      entryRow({ id: 'a', capturedAt: new Date('2026-07-15T09:00:00.000Z') }),
    ])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(getInsightWithRetryMock).toHaveBeenCalledTimes(1)
    expect(insightCreateMock).toHaveBeenCalledTimes(1)
  })

  it('Given a premium user on psychoanalysis, should pass lens: psychoanalysis and still carry no memory key', async () => {
    await new DispatchWeeklyIfDueUseCase().execute(input({ lens: 'psychoanalysis' }))

    const call = getInsightWithRetryMock.mock.calls[0]?.[0] as { lens?: string }
    expect(call.lens).toBe('psychoanalysis')
    expect('memory' in call).toBe(false)
  })

  it('Given entries on only two days, should hand the model the window Monday and Sunday rather than the first and last entry dates', async () => {
    moodGetManyMock.mockResolvedValue([
      entryRow({ id: 'b', capturedAt: new Date('2026-07-16T09:00:00.000Z') }),
      entryRow({ id: 'a', capturedAt: new Date('2026-07-14T09:00:00.000Z') }),
    ])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    const prompt = weeklyPromptSentToModel()
    expect(prompt).toContain(
      `Week: ${COMPLETED_WINDOW_MONDAY} → ${COMPLETED_WINDOW_SUNDAY} (Monday to Sunday)`,
    )
    expect(prompt).not.toContain('Week: 2026-07-14')
    expect(prompt).not.toContain('→ 2026-07-16 (Monday to Sunday)')
  })

  it('Given a quiet week, should tell the model how many days carry an entry out of seven', async () => {
    moodGetManyMock.mockResolvedValue([
      entryRow({ id: 'b', capturedAt: new Date('2026-07-16T09:00:00.000Z') }),
      entryRow({ id: 'a', capturedAt: new Date('2026-07-14T09:00:00.000Z') }),
    ])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(weeklyPromptSentToModel()).toContain('Days the user wrote: 2 of 7.')
  })

  it('Given two entries on the same day, should count days written rather than entries written', async () => {
    moodGetManyMock.mockResolvedValue([
      entryRow({ id: 'c', capturedAt: new Date('2026-07-16T09:00:00.000Z') }),
      entryRow({ id: 'b', capturedAt: new Date('2026-07-15T21:00:00.000Z') }),
      entryRow({ id: 'a', capturedAt: new Date('2026-07-15T09:00:00.000Z') }),
    ])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(weeklyPromptSentToModel()).toContain('Days the user wrote: 2 of 7.')
    expect(insightCreateMock.mock.calls[0]?.[0].data.contextJson).toMatchObject({
      entryCount: 3,
      daysWithEntries: 2,
    })
  })

  it('Given the layer is on and the provider answers, should record that the letter carried the astrology layer', async () => {
    await new DispatchWeeklyIfDueUseCase().execute(input({ astrologyEnabled: true }))

    expect(insightCreateMock.mock.calls[0]?.[0].data.contextJson.astrologyLayer).toBe(true)
  })

  it('Given the layer is off and the provider answers, should record that the letter carried no astrology', async () => {
    await new DispatchWeeklyIfDueUseCase().execute(input({ astrologyEnabled: false }))

    expect(insightCreateMock.mock.calls[0]?.[0].data.contextJson.astrologyLayer).toBe(false)
  })

  it('Given the layer is on but the provider fails, should record the canned letter as carrying no astrology', async () => {
    getInsightWithRetryMock.mockResolvedValue(null)

    await new DispatchWeeklyIfDueUseCase().execute(input({ astrologyEnabled: true }))

    expect(insightCreateMock.mock.calls[0]?.[0].data.source).toBe('canned')
    expect(insightCreateMock.mock.calls[0]?.[0].data.contextJson.astrologyLayer).toBe(false)
  })

  it('Given a Madrid entry captured just before local midnight in UTC terms, should count it on the local day it was lived, not the UTC one', async () => {
    moodGetManyMock.mockResolvedValue([
      entryRow({ id: 'c', capturedAt: new Date('2026-07-16T09:00:00.000Z') }),
      entryRow({ id: 'b', capturedAt: new Date('2026-07-14T10:00:00.000Z') }),
      entryRow({ id: 'a', capturedAt: new Date('2026-07-13T22:30:00.000Z') }),
    ])

    await new DispatchWeeklyIfDueUseCase().execute(input(MADRID))

    expect(insightCreateMock.mock.calls[0]?.[0].data.contextJson).toMatchObject({
      entryCount: 3,
      daysWithEntries: 2,
    })
  })

  it('Given two New York entries that share a UTC date but not a local one, should count them as two days', async () => {
    moodGetManyMock.mockResolvedValue([
      entryRow({ id: 'b', capturedAt: new Date('2026-07-14T15:00:00.000Z') }),
      entryRow({ id: 'a', capturedAt: new Date('2026-07-14T02:00:00.000Z') }),
    ])

    await new DispatchWeeklyIfDueUseCase().execute(input(NEW_YORK))

    expect(insightCreateMock.mock.calls[0]?.[0].data.contextJson).toMatchObject({
      entryCount: 2,
      daysWithEntries: 2,
    })
  })

  it('Given a location-less user, should count the local civil days in UTC without dropping either of them', async () => {
    moodGetManyMock.mockResolvedValue([
      entryRow({ id: 'b', capturedAt: new Date('2026-07-16T09:00:00.000Z') }),
      entryRow({ id: 'a', capturedAt: new Date('2026-07-14T09:00:00.000Z') }),
    ])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(insightCreateMock.mock.calls[0]?.[0].data.contextJson).toMatchObject({
      daysWithEntries: 2,
    })
  })

  it('Given a stored weekly, should keep every context field shipped clients already read and add the density beside them', async () => {
    moodGetManyMock.mockResolvedValue([
      entryRow({ id: 'b', intensity: 4, moodSlot: 3, capturedAt: new Date('2026-07-17T09:00:00.000Z') }),
      entryRow({ id: 'a', intensity: 3, moodSlot: 2, capturedAt: new Date('2026-07-15T09:00:00.000Z') }),
    ])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(insightCreateMock.mock.calls[0]?.[0].data.contextJson).toEqual({
      avgIntensity: 3.5,
      avgValence: 2.5,
      weekStart: '2026-07-13',
      weekEnd: '2026-07-20',
      entryCount: 2,
      daysWithEntries: 2,
      astrologyLayer: false,
    })
  })

  it('Given entries in the completed week, should persist the weekly with its window averages', async () => {
    moodGetManyMock.mockResolvedValue([
      entryRow({ id: 'b', intensity: 4, moodSlot: 3, capturedAt: new Date('2026-07-17T09:00:00.000Z') }),
      entryRow({ id: 'a', intensity: 3, moodSlot: 2, capturedAt: new Date('2026-07-15T09:00:00.000Z') }),
    ])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(getInsightWithRetryMock).toHaveBeenCalledTimes(1)
    expect(insightCreateMock).toHaveBeenCalledTimes(1)
    expect(insightCreateMock.mock.calls[0]?.[0].data).toMatchObject({
      cadence: 'weekly',
      source: 'ai',
      locale: 'es',
      contextJson: {
        avgIntensity: 3.5,
        avgValence: 2.5,
        weekStart: '2026-07-13',
        weekEnd: '2026-07-20',
        entryCount: 2,
      },
    })
  })

  it('Given the completed week, should read only entries captured inside it', async () => {
    await new DispatchWeeklyIfDueUseCase().execute(input())

    const where = moodGetManyMock.mock.calls[0]?.[0]?.where
    expect(where.userId).toBe('user-1')
    expect(where.capturedAt.gte.toISOString()).toBe('2026-07-13T00:00:00.000Z')
    expect(where.capturedAt.lt.toISOString()).toBe('2026-07-20T00:00:00.000Z')
  })

  it('Given safety-flagged entries in the week, should leave them out of the prompt and out of the averages', async () => {
    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(moodGetManyMock.mock.calls[0]?.[0]?.where.safetyFlag).toBe(false)
  })

  it('Given every entry in the week is safety-flagged, should stay silent — no AI call, no row', async () => {
    moodGetManyMock.mockResolvedValue([])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(getInsightWithRetryMock).not.toHaveBeenCalled()
    expect(insightCreateMock).not.toHaveBeenCalled()
  })

  it('Given the AI pipeline returns nothing, should persist canned prose rather than nothing', async () => {
    getInsightWithRetryMock.mockResolvedValue(null)

    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(buildCannedFallbackMock).toHaveBeenCalledTimes(1)
    expect(insightCreateMock.mock.calls[0]?.[0].data).toMatchObject({ source: 'canned' })
  })

  it('Given a racing writer won the unique constraint, should swallow it instead of throwing', async () => {
    insightCreateMock.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: '5.22.0',
      }),
    )

    await expect(
      new DispatchWeeklyIfDueUseCase().execute(input()),
    ).resolves.toBeUndefined()
  })

  it('Given the completed window, should look the existing row up under that window key', async () => {
    await new DispatchWeeklyIfDueUseCase().execute(input())

    const where = insightGetOneMock.mock.calls[0]?.[0]?.where
    expect(where.cadence).toBe('weekly')
    expect(JSON.stringify(where.weeklyWindowKey)).toContain(COMPLETED_WINDOW_KEY)
  })

  it('Given two locales in the same week, should store them under distinct per-locale window keys', async () => {
    await new DispatchWeeklyIfDueUseCase().execute(input({ locale: 'es' }))
    await new DispatchWeeklyIfDueUseCase().execute(input({ locale: 'en' }))

    expect(insightCreateMock.mock.calls[0]?.[0].data.weeklyWindowKey).toBe(
      `${COMPLETED_WINDOW_KEY}|es`,
    )
    expect(insightCreateMock.mock.calls[1]?.[0].data.weeklyWindowKey).toBe(
      `${COMPLETED_WINDOW_KEY}|en`,
    )
  })

  it('Given a language switch, should look the week up under the requested locale only', async () => {
    await new DispatchWeeklyIfDueUseCase().execute(input({ locale: 'en' }))

    const where = insightGetOneMock.mock.calls[0]?.[0]?.where
    expect(where.locale).toBe('en')
    expect(where.weeklyWindowKey.in).toEqual([`${COMPLETED_WINDOW_KEY}|en`, COMPLETED_WINDOW_KEY])
  })

  it('Given a legacy row stored under a bare window key, should still count as the same locale week and not regenerate', async () => {
    insightGetOneMock.mockImplementation(async ({ where }: { where: Record<string, unknown> }) => {
      const legacyRow = { id: 'legacy', locale: 'es', weeklyWindowKey: COMPLETED_WINDOW_KEY }
      const keys = (where['weeklyWindowKey'] as { in: string[] }).in
      const localeMatches = where['locale'] === legacyRow.locale
      return localeMatches && keys.includes(legacyRow.weeklyWindowKey) ? legacyRow : null
    })

    await new DispatchWeeklyIfDueUseCase().execute(input({ locale: 'es' }))

    expect(getInsightWithRetryMock).not.toHaveBeenCalled()
    expect(insightCreateMock).not.toHaveBeenCalled()
  })

  it('Given concurrent entry creates for the same user, week and locale, should spend a single AI call', async () => {
    let releaseAi: (value: { title: string; body: string }) => void = () => {}
    getInsightWithRetryMock.mockImplementation(
      () =>
        new Promise((resolve) => {
          releaseAi = resolve
        }),
    )

    const useCase = new DispatchWeeklyIfDueUseCase()
    const flights = [
      useCase.execute(input()),
      useCase.execute(input()),
      new DispatchWeeklyIfDueUseCase().execute(input()),
    ]
    await vi.advanceTimersByTimeAsync(0)
    releaseAi({ title: 'La semana', body: 'Cuerpo' })
    await Promise.all(flights)

    expect(getInsightWithRetryMock).toHaveBeenCalledTimes(1)
    expect(insightCreateMock).toHaveBeenCalledTimes(1)
  })

  it('Given a dispatch that already settled, should let the next week dispatch through rather than staying deduped forever', async () => {
    await new DispatchWeeklyIfDueUseCase().execute(input())
    await new DispatchWeeklyIfDueUseCase().execute(input())

    expect(getInsightWithRetryMock).toHaveBeenCalledTimes(2)
  })

  it('Given concurrent dispatches in different locales, should render each locale once', async () => {
    let pending = 0
    getInsightWithRetryMock.mockImplementation(async () => {
      pending += 1
      return { title: `title-${pending}`, body: 'body' }
    })

    await Promise.all([
      new DispatchWeeklyIfDueUseCase().execute(input({ locale: 'es' })),
      new DispatchWeeklyIfDueUseCase().execute(input({ locale: 'en' })),
    ])

    expect(getInsightWithRetryMock).toHaveBeenCalledTimes(2)
    expect(insightCreateMock).toHaveBeenCalledTimes(2)
  })

  it('Given no saved location but a client zone where the same instant reads as the prior Sunday, should key the weekly window to that zone rather than UTC', async () => {
    vi.setSystemTime(new Date('2026-06-29T02:00:00.000Z'))

    await new DispatchWeeklyIfDueUseCase().execute(
      input({ locationLat: null, locationLng: null, clientTimeZone: 'America/New_York' }),
    )

    expect(insightCreateMock.mock.calls[0]?.[0].data.weeklyWindowKey).toBe('2026-06-15|es')
  })

  it('Given a saved lat/lng AND a client zone, should ignore the client zone and key the window from the saved location', async () => {
    vi.setSystemTime(new Date('2026-06-29T02:00:00.000Z'))

    await new DispatchWeeklyIfDueUseCase().execute(
      input({ locationLat: 40.7128, locationLng: -74.006, clientTimeZone: 'Pacific/Kiritimati' }),
    )

    expect(insightCreateMock.mock.calls[0]?.[0].data.weeklyWindowKey).toBe('2026-06-15|es')
  })

  it('Given a legacy bare-key row in another locale, should mint the requested locale instead of orphaning the week', async () => {
    insightGetOneMock.mockImplementation(async ({ where }: { where: Record<string, unknown> }) => {
      const legacyRow = { id: 'legacy', locale: 'es', weeklyWindowKey: COMPLETED_WINDOW_KEY }
      const keys = (where['weeklyWindowKey'] as { in: string[] }).in
      const localeMatches = where['locale'] === legacyRow.locale
      return localeMatches && keys.includes(legacyRow.weeklyWindowKey) ? legacyRow : null
    })

    await new DispatchWeeklyIfDueUseCase().execute(input({ locale: 'en' }))

    expect(insightCreateMock).toHaveBeenCalledTimes(1)
    expect(insightCreateMock.mock.calls[0]?.[0].data.weeklyWindowKey).toBe(
      `${COMPLETED_WINDOW_KEY}|en`,
    )
  })
})

describe('[DispatchWeeklyIfDueUseCase] weather is only spoken about where it was measured', () => {
  const weatherSnapshot = (overrides: Record<string, unknown> = {}) => ({
    temperatureC: 24,
    weatherCode: 3,
    cloudCoverPct: 80,
    precipitationMm: 0,
    isLiveAnchored: true,
    isReplayFetched: false,
    ...overrides,
  })

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    insightGetOneMock.mockReset()
    insightCreateMock.mockReset()
    moodGetManyMock.mockReset()
    getInsightWithRetryMock.mockReset()
    buildCannedFallbackMock.mockReset()
    insightGetOneMock.mockResolvedValue(null)
    insightCreateMock.mockResolvedValue({ id: 'weekly-1' })
    getInsightWithRetryMock.mockResolvedValue({ title: 'La semana', body: 'Cuerpo' })
    buildCannedFallbackMock.mockReturnValue({ title: 'Canned', body: 'Canned body' })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given anchored, non-anchored and replay-fetched rows in the same week, should carry weather only for the anchored non-replayed rows', async () => {
    moodGetManyMock.mockResolvedValue([
      entryRow({
        id: 'anchored',
        capturedAt: new Date('2026-07-17T09:00:00.000Z'),
        weatherSnapshot: weatherSnapshot(),
      }),
      entryRow({
        id: 'saved-place-fallback',
        capturedAt: new Date('2026-07-16T09:00:00.000Z'),
        weatherSnapshot: weatherSnapshot({ isLiveAnchored: false }),
      }),
      entryRow({
        id: 'replayed',
        capturedAt: new Date('2026-07-15T09:00:00.000Z'),
        weatherSnapshot: weatherSnapshot({ isReplayFetched: true }),
      }),
    ])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    const weekly = getInsightWithRetryMock.mock.calls[0]?.[0].weekly as {
      entries: ReadonlyArray<{ isoDate: string; weather: unknown }>
    }
    const byDate = Object.fromEntries(weekly.entries.map((e) => [e.isoDate, e.weather]))

    expect(byDate['2026-07-17']).toEqual({
      temperatureC: 24,
      weatherCode: 3,
      cloudCoverPct: 80,
      precipitationMm: 0,
    })
    expect(byDate['2026-07-16']).toBeNull()
    expect(byDate['2026-07-15']).toBeNull()
  })

  it('Given anchored, non-anchored and replay-fetched rows in the same week, should still carry mood and reflection for every row regardless of weather', async () => {
    moodGetManyMock.mockResolvedValue([
      entryRow({
        id: 'anchored',
        capturedAt: new Date('2026-07-17T09:00:00.000Z'),
        descriptor: 'bright',
        reflection: 'a clear day',
        weatherSnapshot: weatherSnapshot(),
      }),
      entryRow({
        id: 'saved-place-fallback',
        capturedAt: new Date('2026-07-16T09:00:00.000Z'),
        descriptor: 'unsettled',
        reflection: 'far from home',
        weatherSnapshot: weatherSnapshot({ isLiveAnchored: false }),
      }),
    ])

    await new DispatchWeeklyIfDueUseCase().execute(input())

    const weekly = getInsightWithRetryMock.mock.calls[0]?.[0].weekly as {
      entries: ReadonlyArray<{ isoDate: string; descriptor: string; reflection: string }>
    }
    const byDate = Object.fromEntries(
      weekly.entries.map((e) => [e.isoDate, { descriptor: e.descriptor, reflection: e.reflection }]),
    )

    expect(byDate['2026-07-17']).toEqual({ descriptor: 'bright', reflection: 'a clear day' })
    expect(byDate['2026-07-16']).toEqual({ descriptor: 'unsettled', reflection: 'far from home' })
  })
})

describe('[DispatchWeeklyIfDueUseCase] register telemetry', () => {
  const fakeLog = () => ({ warn: vi.fn(), info: vi.fn(), error: vi.fn() })

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    insightGetOneMock.mockReset().mockResolvedValue(null)
    insightCreateMock.mockReset().mockResolvedValue({ id: 'weekly-1' })
    moodGetManyMock.mockReset().mockResolvedValue([
      entryRow({ id: 'entry-2', capturedAt: new Date('2026-07-16T09:00:00.000Z') }),
      entryRow(),
    ])
    getInsightWithRetryMock.mockReset()
    buildCannedFallbackMock.mockReset().mockReturnValue({ title: 'Canned', body: 'Canned body' })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given an AI weekly whose body acts on the reader, should warn once naming the surface and the window', async () => {
    const log = fakeLog()
    getInsightWithRetryMock.mockResolvedValue({
      title: 'Una semana',
      body: 'Hoy, puede haber un susurro en el aire que te invita a sentir más profundamente.',
    })

    await new DispatchWeeklyIfDueUseCase().execute(input({ log }))

    expect(log.warn).toHaveBeenCalledTimes(1)
    expect(log.warn).toHaveBeenCalledWith(
      expect.objectContaining({
        event: 'ai.register.violation',
        surface: 'weekly',
        weeklyWindowKey: `${COMPLETED_WINDOW_KEY}|es`,
        check: 23,
        rule: 'outsideWorldActs',
      }),
      expect.any(String),
    )
  })

  it('Given a canned weekly, should never scan it', async () => {
    const log = fakeLog()
    getInsightWithRetryMock.mockResolvedValue(null)
    buildCannedFallbackMock.mockReturnValue({
      title: 'Una semana',
      body: 'El día te invita a parar un momento.',
    })

    await new DispatchWeeklyIfDueUseCase().execute(input({ log }))

    expect(log.warn).not.toHaveBeenCalled()
  })

  it('Given a weekly that loses the write race, should not warn on a row it did not persist', async () => {
    const log = fakeLog()
    getInsightWithRetryMock.mockResolvedValue({
      title: 'Una semana',
      body: 'El día te invita a parar un momento.',
    })
    insightCreateMock.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('unique', {
        code: 'P2002',
        clientVersion: '5.0.0',
      }),
    )

    await new DispatchWeeklyIfDueUseCase().execute(input({ log }))

    expect(log.warn).not.toHaveBeenCalled()
  })
})
