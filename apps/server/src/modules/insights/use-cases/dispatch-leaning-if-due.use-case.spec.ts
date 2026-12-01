import { describe, it, expect, vi, beforeEach } from 'vitest'
import { Prisma } from '@prisma/client'
import type { LeaningVerdict, PatternInput } from '@tides/patterns'

const getOneMock = vi.fn()
const getManyMock = vi.fn()
const createMock = vi.fn()
const assemblePatternInputMock = vi.fn()
const countRecentEntriesMock = vi.fn()
const detectLeaningMock = vi.fn()

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getOne = getOneMock
    getMany = getManyMock
    create = createMock
  },
}))

vi.mock('./assemble-pattern-input.use-case', () => ({
  assemblePatternInput: assemblePatternInputMock,
  countRecentEntries: countRecentEntriesMock,
}))

vi.mock('@tides/patterns', async () => {
  const actual = await vi.importActual<typeof import('@tides/patterns')>('@tides/patterns')
  return { ...actual, detectLeaning: detectLeaningMock }
})

const { LEANING_GATES } = await vi.importActual<typeof import('@tides/patterns')>('@tides/patterns')

const { DispatchLeaningIfDueUseCase, leaningCycleKey } = await import('./dispatch-leaning-if-due.use-case')

const WARMTH_HIGHER: LeaningVerdict = {
  templateId: 'leaning-warmth',
  variable: 'warmth',
  direction: 'higher',
  medianGap: 2,
  armSize: 6,
  rowCount: 18,
  entryCount: 18,
  coverage: 1,
}

const WARMTH_LOWER: LeaningVerdict = { ...WARMTH_HIGHER, direction: 'lower', medianGap: -2 }

const PATTERN_INPUT: PatternInput = { days: [], tier: 'free', manifestVersion: 1, seed: 'user-1:cycle' }

const markerRow = (contextJson: unknown) => ({
  id: 'marker-1',
  cadence: 'leaning-eval',
  contextJson,
  createdAt: new Date(),
})

const patternRowOfTier = (requiredTier: string) => ({
  id: `pattern-${requiredTier}`,
  cadence: 'pattern',
  contextJson: { templateId: 'pattern-warmth', requiredTier },
})

const rowsCreated = (cadence: string) =>
  createMock.mock.calls.map(([arg]) => arg.data).filter((data) => data.cadence === cadence)

const markerContext = () => rowsCreated('leaning-eval')[0]?.contextJson

/**
 * `getOne` is called twice and in a fixed order: this cycle's marker, then the
 * most recent marker of any cycle. Driving them positionally is what lets a
 * test say "there is a prior verdict but no marker for this week."
 */
const markers = (thisCycle: unknown, mostRecent: unknown) => {
  getOneMock.mockReset()
  getOneMock.mockResolvedValueOnce(thisCycle).mockResolvedValueOnce(mostRecent)
}

describe('[DispatchLeaningIfDueUseCase]', () => {
  beforeEach(() => {
    getOneMock.mockReset().mockResolvedValue(null)
    getManyMock.mockReset().mockResolvedValue([])
    createMock.mockReset().mockResolvedValue({})
    assemblePatternInputMock.mockReset().mockResolvedValue(PATTERN_INPUT)
    countRecentEntriesMock.mockReset().mockResolvedValue(20)
    detectLeaningMock.mockReset().mockReturnValue(WARMTH_HIGHER)
  })

  it('Given a qualifying window, should write one core-tier leaning row carrying the catalog body in the dispatch locale', async () => {
    await new DispatchLeaningIfDueUseCase().execute({ userId: 'user-1', locale: 'es' })

    const rows = rowsCreated('leaning')
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({
      locale: 'es',
      title: '',
      body: 'Hasta ahora, tus emociones han sido más intensas en los días más cálidos. Puede que esto cambie.',
      weeklyWindowKey: leaningCycleKey(),
    })
    expect(rows[0].contextJson).toMatchObject({
      templateId: 'leaning-warmth',
      direction: 'higher',
      requiredTier: 'core',
    })
  })

  it('Given a marker already written for this cycle, should not evaluate or write anything again', async () => {
    markers(markerRow({ schemaKind: 'leaning-eval' }), null)

    await new DispatchLeaningIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(assemblePatternInputMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given two dispatches inside one cycle, should leave exactly one leaning row — the second sees the first marker', async () => {
    await new DispatchLeaningIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })
    markers(markerRow({ schemaKind: 'leaning-eval', lastServed: null }), null)
    await new DispatchLeaningIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(rowsCreated('leaning')).toHaveLength(1)
  })

  it('Given a verdict that reverses last week on the same variable, should say nothing at all', async () => {
    markers(null, markerRow({ lastServed: { templateId: 'leaning-warmth', direction: 'higher' } }))
    detectLeaningMock.mockReturnValue(WARMTH_LOWER)

    await new DispatchLeaningIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(rowsCreated('leaning')).toEqual([])
    expect(rowsCreated('leaning-eval')).toHaveLength(1)
  })

  it('Given a suppressed reversal, should carry last week verdict forward so the reversal cannot arrive a cycle late', async () => {
    markers(null, markerRow({ lastServed: { templateId: 'leaning-warmth', direction: 'higher' } }))
    detectLeaningMock.mockReturnValue(WARMTH_LOWER)

    await new DispatchLeaningIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(markerContext()).toMatchObject({
      lastServed: { templateId: 'leaning-warmth', direction: 'higher' },
    })
  })

  it('Given a verdict that reverses last week on a different variable, should speak — the rule is scoped to the variable', async () => {
    markers(null, markerRow({ lastServed: { templateId: 'leaning-rain', direction: 'higher' } }))
    detectLeaningMock.mockReturnValue(WARMTH_LOWER)

    await new DispatchLeaningIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(rowsCreated('leaning')).toHaveLength(1)
  })

  it.each(['core', 'premium', 'astro'])(
    'Given a user who has ever had a %s pattern, should say nothing even with a qualifying window and no pattern showing',
    async (requiredTier) => {
      getManyMock.mockResolvedValue([patternRowOfTier(requiredTier)])

      await new DispatchLeaningIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

      expect(assemblePatternInputMock).not.toHaveBeenCalled()
      expect(rowsCreated('leaning')).toEqual([])
      expect(markerContext()).toMatchObject({ doorClosed: true })
    },
  )

  it('Given a pattern row whose tier is unreadable, should still close the door — denying one rotation slot costs less than losing the register', async () => {
    getManyMock.mockResolvedValue([{ id: 'legacy', cadence: 'pattern', contextJson: null }])

    await new DispatchLeaningIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(rowsCreated('leaning')).toEqual([])
    expect(markerContext()).toMatchObject({ doorClosed: true })
  })

  it('Given a user who has never had a pattern of any tier, should leave the door open', async () => {
    getManyMock.mockResolvedValue([])

    await new DispatchLeaningIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(rowsCreated('leaning')).toHaveLength(1)
    expect(markerContext()).toMatchObject({ doorClosed: false })
  })

  it('Given a marker that already recorded the closed door, should stay closed after the pattern rows are gone', async () => {
    markers(null, markerRow({ doorClosed: true }))
    getManyMock.mockResolvedValue([])

    await new DispatchLeaningIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(rowsCreated('leaning')).toEqual([])
    expect(markerContext()).toMatchObject({ doorClosed: true })
  })

  it('Given fewer entries than the leaning floor, should write only the marker', async () => {
    countRecentEntriesMock.mockResolvedValue(LEANING_GATES.minEntries - 1)

    await new DispatchLeaningIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(assemblePatternInputMock).not.toHaveBeenCalled()
    expect(rowsCreated('leaning')).toEqual([])
    expect(rowsCreated('leaning-eval')).toHaveLength(1)
  })

  it('Given the engine finds nothing, should write only the marker and leave last week verdict untouched', async () => {
    markers(null, markerRow({ lastServed: { templateId: 'leaning-rain', direction: 'lower' } }))
    detectLeaningMock.mockReturnValue(null)

    await new DispatchLeaningIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(rowsCreated('leaning')).toEqual([])
    expect(markerContext()).toMatchObject({
      lastServed: { templateId: 'leaning-rain', direction: 'lower' },
    })
  })

  it('Given a racing dispatch that already inserted this cycle row, should absorb the unique violation and still write the marker', async () => {
    createMock.mockImplementation(async ({ data }: { data: { cadence: string } }) => {
      if (data.cadence === 'leaning') {
        throw new Prisma.PrismaClientKnownRequestError('unique', { code: 'P2002', clientVersion: 'test' })
      }
      return {}
    })

    await new DispatchLeaningIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(rowsCreated('leaning-eval')).toHaveLength(1)
  })

  it('Given a repository that throws, should swallow it — a background register never fails a check-in', async () => {
    createMock.mockRejectedValue(new Error('db down'))

    await expect(
      new DispatchLeaningIfDueUseCase().execute({ userId: 'user-1', locale: 'en' }),
    ).resolves.toBeUndefined()
  })
})
