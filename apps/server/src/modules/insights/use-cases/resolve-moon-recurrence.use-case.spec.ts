import { describe, it, expect, vi, beforeEach } from 'vitest'

const insightGetOneMock = vi.fn()
const insightCreateMock = vi.fn()
const insightUpdateMock = vi.fn()
const moodEntryGetManyMock = vi.fn()
const userGetUniqueMock = vi.fn()

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getOne = insightGetOneMock
    create = insightCreateMock
    update = insightUpdateMock
  },
}))

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryInclude: {},
  MoodEntryRepository: class {
    getMany = moodEntryGetManyMock
  },
}))

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = userGetUniqueMock
  },
}))

const { ResolveMoonRecurrenceUseCase, MOON_RECURRENCE_CADENCE } = await import(
  './resolve-moon-recurrence.use-case'
)
const { MOON_CLAUSE_STATE_CADENCE } = await import('./_moon-clause-state')

const UNDER_A_FULL_MOON = new Date('2026-06-30T21:00:00Z')
const BETWEEN_STATIONS = new Date('2026-06-18T21:00:00Z')

const row = (capturedAt: string, intensity: number, safetyFlag = false) => ({
  id: `row-${capturedAt}`,
  capturedAt: new Date(capturedAt),
  intensity,
  moodSlot: 2,
  descriptor: 'steady',
  safetyFlag,
})

const THREE_HEAVY_FULL_MOONS = [
  row('2026-05-31T20:00:00Z', 5),
  row('2026-05-01T20:00:00Z', 5),
  row('2026-04-02T05:00:00Z', 5),
  row('2026-06-10T20:00:00Z', 3),
  row('2026-06-12T20:00:00Z', 3),
  row('2026-06-16T20:00:00Z', 3),
  row('2026-06-18T20:00:00Z', 3),
  row('2026-06-20T20:00:00Z', 3),
]

type StoredRow = { cadence?: string; contextJson?: unknown; createdAt?: Date; id?: string }

const stubStore = (rows: { patternMarker?: StoredRow | null; clauseState?: StoredRow | null; existing?: StoredRow | null }) => {
  insightGetOneMock.mockImplementation(async (args: { where: { cadence?: string } }) => {
    const cadence = args.where.cadence
    if (cadence === MOON_RECURRENCE_CADENCE) return rows.existing ?? null
    if (cadence === 'pattern-eval') return rows.patternMarker ?? null
    if (cadence === MOON_CLAUSE_STATE_CADENCE) return rows.clauseState ?? null
    return null
  })
}

const createdWithCadence = (cadence: string) =>
  insightCreateMock.mock.calls
    .map(([args]) => args as { data: { cadence: string; contextJson: unknown; weeklyWindowKey: string; templateId?: string } })
    .filter((args) => args.data.cadence === cadence)

describe('[ResolveMoonRecurrenceUseCase]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    insightCreateMock.mockResolvedValue({})
    insightUpdateMock.mockResolvedValue({})
    moodEntryGetManyMock.mockResolvedValue(THREE_HEAVY_FULL_MOONS)
    userGetUniqueMock.mockResolvedValue({ resurfacingEnabled: true })
    stubStore({})
  })

  it('Given no station occurring, should do nothing and read no entries', async () => {
    const result = await new ResolveMoonRecurrenceUseCase().execute({
      userId: 'u1',
      locale: 'en',
      now: BETWEEN_STATIONS,
    })

    expect(result).toBeNull()
    expect(moodEntryGetManyMock).not.toHaveBeenCalled()
    expect(insightCreateMock).not.toHaveBeenCalled()
  })

  it('Given a station occurring, should write one core-tier row keyed to the lunation', async () => {
    const result = await new ResolveMoonRecurrenceUseCase().execute({
      userId: 'u1',
      locale: 'es',
      now: UNDER_A_FULL_MOON,
    })

    const created = createdWithCadence(MOON_RECURRENCE_CADENCE)
    expect(created).toHaveLength(1)
    // The true full moon (2026-06-29T23:57:40Z) sits ~2 minutes before UTC
    // midnight; @tides/astro's closed-form sun/moon series lands ~3.4 minutes
    // later, on the other side of it (packages/astro/src/find-lunation-instant
    // .day-key-stability.spec.ts covers this and bounds it to <10 minutes).
    expect(created[0]?.data.weeklyWindowKey).toBe('full:2026-06-30')
    expect(created[0]?.data.templateId).toBe('moon-recurrence-full')
    expect(result?.requiredTier).toBe('core')
    expect(result?.stationInstant).toMatch(/^2026-06-30T/)
    expect(result?.eligible).toEqual({ recurrence: true, mood: true })
  })

  it('Given a row already written for this lunation, should reuse it rather than re-derive', async () => {
    const stored = {
      contextJson: {
        schemaKind: 'moon-recurrence',
        station: 'full',
        stationInstant: '2026-06-29T23:57:41.095Z',
        priorInstanceCount: 3,
        eligible: { recurrence: true, mood: false },
        suppressed: {},
      },
    }
    stubStore({ existing: stored })

    const result = await new ResolveMoonRecurrenceUseCase().execute({
      userId: 'u1',
      locale: 'en',
      now: UNDER_A_FULL_MOON,
    })

    expect(result?.priorInstanceCount).toBe(3)
    expect(moodEntryGetManyMock).not.toHaveBeenCalled()
    expect(insightCreateMock).not.toHaveBeenCalled()
  })

  it('Given repeated calls on the same lunation, should stay identical across refetches', async () => {
    const useCase = new ResolveMoonRecurrenceUseCase()
    const first = await useCase.execute({ userId: 'u1', locale: 'en', now: UNDER_A_FULL_MOON })

    const created = createdWithCadence(MOON_RECURRENCE_CADENCE)[0]
    stubStore({ existing: { contextJson: created?.data.contextJson } })

    const second = await useCase.execute({
      userId: 'u1',
      locale: 'en',
      now: new Date(UNDER_A_FULL_MOON.getTime() + 3 * 60 * 60 * 1000),
    })

    expect(second).toEqual(first)
    expect(createdWithCadence(MOON_RECURRENCE_CADENCE)).toHaveLength(1)
  })

  it('Given a fresh lunar pattern marker, should suppress the whole card', async () => {
    stubStore({
      patternMarker: {
        createdAt: new Date(UNDER_A_FULL_MOON.getTime() - 24 * 60 * 60 * 1000),
        contextJson: { activeTemplateId: 'pattern-moon-phase' },
      },
    })

    const result = await new ResolveMoonRecurrenceUseCase().execute({
      userId: 'u1',
      locale: 'en',
      now: UNDER_A_FULL_MOON,
    })

    expect(result?.eligible).toEqual({ recurrence: false, mood: false })
  })

  it('Given a lunar pattern beyond the first card, should suppress the whole card', async () => {
    stubStore({
      patternMarker: {
        createdAt: new Date(UNDER_A_FULL_MOON.getTime() - 24 * 60 * 60 * 1000),
        contextJson: {
          activeTemplateId: 'pattern-pressure',
          activeTemplateIds: ['pattern-pressure', 'pattern-moon-phase'],
        },
      },
    })

    const result = await new ResolveMoonRecurrenceUseCase().execute({
      userId: 'u1',
      locale: 'en',
      now: UNDER_A_FULL_MOON,
    })

    expect(result?.eligible).toEqual({ recurrence: false, mood: false })
  })

  it('Given a fresh non-lunar pattern marker, should keep the sentence and drop the clause', async () => {
    stubStore({
      patternMarker: {
        createdAt: new Date(UNDER_A_FULL_MOON.getTime() - 24 * 60 * 60 * 1000),
        contextJson: { activeTemplateId: 'pattern-pressure' },
      },
    })

    const result = await new ResolveMoonRecurrenceUseCase().execute({
      userId: 'u1',
      locale: 'en',
      now: UNDER_A_FULL_MOON,
    })

    expect(result?.eligible).toEqual({ recurrence: true, mood: false })
  })

  it('Given a stale pattern marker, should treat the pattern as no longer live', async () => {
    stubStore({
      patternMarker: {
        createdAt: new Date(UNDER_A_FULL_MOON.getTime() - 120 * 24 * 60 * 60 * 1000),
        contextJson: { activeTemplateId: 'pattern-moon-phase' },
      },
    })

    const result = await new ResolveMoonRecurrenceUseCase().execute({
      userId: 'u1',
      locale: 'en',
      now: UNDER_A_FULL_MOON,
    })

    expect(result?.eligible.recurrence).toBe(true)
  })

  it('Given the clause becomes eligible, should record the station as offered', async () => {
    await new ResolveMoonRecurrenceUseCase().execute({
      userId: 'u1',
      locale: 'en',
      now: UNDER_A_FULL_MOON,
    })

    const state = createdWithCadence(MOON_CLAUSE_STATE_CADENCE)[0]
    expect(state?.data.contextJson).toMatchObject({ offered: ['full'], retired: [] })
  })

  it('Given unanimity breaks after the clause was offered, should retire it for that station', async () => {
    moodEntryGetManyMock.mockResolvedValue([
      row('2026-05-31T20:00:00Z', 5),
      row('2026-05-01T20:00:00Z', 5),
      row('2026-04-02T05:00:00Z', 2),
      row('2026-06-10T20:00:00Z', 3),
      row('2026-06-12T20:00:00Z', 3),
      row('2026-06-16T20:00:00Z', 3),
    ])
    stubStore({
      clauseState: { id: 'state-1', contextJson: { offered: ['full'], retired: [] } },
    })

    const result = await new ResolveMoonRecurrenceUseCase().execute({
      userId: 'u1',
      locale: 'en',
      now: UNDER_A_FULL_MOON,
    })

    expect(result?.eligible).toEqual({ recurrence: true, mood: false })
    expect(insightUpdateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'state-1' },
        data: { contextJson: expect.objectContaining({ retired: ['full'] }) },
      }),
    )
  })

  it('Given a page kept with no mood at a prior full moon after the clause was offered, should not retire it', async () => {
    moodEntryGetManyMock.mockResolvedValue([
      row('2026-05-31T20:00:00Z', 5),
      row('2026-05-01T20:00:00Z', 5),
      { ...row('2026-04-02T05:00:00Z', 3), moodSlot: null, descriptor: '' },
      row('2026-06-10T20:00:00Z', 3),
      row('2026-06-12T20:00:00Z', 3),
      row('2026-06-16T20:00:00Z', 3),
    ])
    stubStore({
      clauseState: { id: 'state-1', contextJson: { offered: ['full'], retired: [] } },
    })

    const result = await new ResolveMoonRecurrenceUseCase().execute({
      userId: 'u1',
      locale: 'en',
      now: UNDER_A_FULL_MOON,
    })

    expect(result?.priorInstanceCount).toBe(3)
    expect(result?.eligible).toEqual({ recurrence: true, mood: false })
    expect(insightUpdateMock).not.toHaveBeenCalled()
    expect(createdWithCadence(MOON_CLAUSE_STATE_CADENCE)).toEqual([])
  })

  it('Given the station is already retired, should refuse the clause even when the data agrees', async () => {
    stubStore({
      clauseState: { id: 'state-1', contextJson: { offered: ['full'], retired: ['full'] } },
    })

    const result = await new ResolveMoonRecurrenceUseCase().execute({
      userId: 'u1',
      locale: 'en',
      now: UNDER_A_FULL_MOON,
    })

    expect(result?.moodSide).toBe('above')
    expect(result?.eligible).toEqual({ recurrence: true, mood: false })
    expect(result?.suppressed.moodClauseRetired).toBe(true)
  })

  it('Given resurfacing turned off, should drop the clause and keep the sentence', async () => {
    userGetUniqueMock.mockResolvedValue({ resurfacingEnabled: false })

    const result = await new ResolveMoonRecurrenceUseCase().execute({
      userId: 'u1',
      locale: 'en',
      now: UNDER_A_FULL_MOON,
    })

    expect(result?.eligible).toEqual({ recurrence: true, mood: false })
  })

  it('Given the repository throws, should swallow it and return nothing rather than break the check-in', async () => {
    moodEntryGetManyMock.mockRejectedValue(new Error('db down'))
    const error = vi.fn()

    const result = await new ResolveMoonRecurrenceUseCase().execute({
      userId: 'u1',
      locale: 'en',
      now: UNDER_A_FULL_MOON,
      log: { error, info: vi.fn() } as never,
    })

    expect(result).toBeNull()
    expect(error).toHaveBeenCalled()
  })
})
