import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { PatternInput, PatternVerdict } from '@tides/patterns'

const getOneMock = vi.fn()
const getManyMock = vi.fn()
const createMock = vi.fn()
const assemblePatternInputMock = vi.fn()
const countRecentEntriesMock = vi.fn()
const detectPatternsMock = vi.fn()
const getPatternCopyMock = vi.fn()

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
  return {
    ...actual,
    detectPatterns: detectPatternsMock,
    getPatternCopy: getPatternCopyMock,
  }
})

const { GATES } = await vi.importActual<typeof import('@tides/patterns')>('@tides/patterns')

const { DispatchPatternIfDueUseCase, patternCycleKey, MATURITY_MIN_ENTRIES, CYCLE_DAYS } = await import(
  './dispatch-pattern-if-due.use-case'
)

const VERDICT: PatternVerdict = {
  templateId: 'pattern-warmth',
  eventKey: 'temperatureC:higher:same-day',
  variable: 'temperatureC',
  direction: 'higher',
  lagFrame: 'same-day',
  moodTarget: 'intensity',
  contextJson: {
    schemaKind: 'pattern-audit',
    manifestVersion: 1,
    rho: 0.42,
    p: 0.01,
    q: 0.02,
    n: 70,
    windowDays: 120,
    halfSplit: { a: 0.4, b: 0.44 },
    coverage: 0.8,
    templateId: 'pattern-warmth',
    variable: 'temperatureC',
    direction: 'higher',
    lagFrame: 'same-day',
    requiredTier: 'core',
  },
  priority: 0.1764,
}

const COPY = { title: 'Warmer days', body: 'On warmer days, your intensity tends to rise.' }

const patternInputFor = (tier: 'free' | 'full'): PatternInput => ({
  days: [],
  tier,
  manifestVersion: 1,
  seed: 'user-1:cycle',
})

describe('[DispatchPatternIfDueUseCase]', () => {
  beforeEach(() => {
    getOneMock.mockReset()
    getManyMock.mockReset().mockResolvedValue([])
    createMock.mockReset()
    assemblePatternInputMock.mockReset()
    countRecentEntriesMock.mockReset()
    detectPatternsMock.mockReset()
    getPatternCopyMock.mockReset()
  })

  it('Given fewer recent entries than the maturity gate, should skip without writing any marker', async () => {
    getOneMock.mockResolvedValue(null)
    countRecentEntriesMock.mockResolvedValue(MATURITY_MIN_ENTRIES - 1)

    await new DispatchPatternIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(assemblePatternInputMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('persists additive detector evidence through the existing dispatch without adding an evaluation or changing its event key', async () => {
    const dayEvidence = {
      version: 1 as const, from: '2026-01-01', to: '2026-01-02',
      groups: [
        { conditionKey: 'day', days: [{ localDayKey: '2026-01-01', moodSlot: 0 }] },
        { conditionKey: 'night', days: [{ localDayKey: '2026-01-02', moodSlot: null }] },
      ],
    }
    const verdict = { ...VERDICT, contextJson: { ...VERDICT.contextJson, dayEvidence } }
    getOneMock.mockResolvedValue(null)
    countRecentEntriesMock.mockResolvedValue(70)
    assemblePatternInputMock.mockResolvedValue(patternInputFor('full'))
    detectPatternsMock.mockReturnValue([verdict])
    getPatternCopyMock.mockReturnValue(COPY)

    await new DispatchPatternIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(detectPatternsMock).toHaveBeenCalledTimes(1)
    expect(createMock).toHaveBeenCalledTimes(2)
    expect(createMock.mock.calls[0]?.[0].data.contextJson).toEqual({ ...verdict.contextJson, eventKey: verdict.eventKey })
  })

  it('Given a surfacing verdict with vetted copy outside cooldown, should write the pattern row then the marker, both keyed to the cycle', async () => {
    getOneMock.mockResolvedValue(null)
    countRecentEntriesMock.mockResolvedValue(70)
    assemblePatternInputMock.mockResolvedValue(patternInputFor('full'))
    detectPatternsMock.mockReturnValue([VERDICT])
    getPatternCopyMock.mockReturnValue(COPY)

    await new DispatchPatternIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(createMock).toHaveBeenCalledTimes(2)

    const patternCall = createMock.mock.calls[0]?.[0]
    expect(patternCall.data.cadence).toBe('pattern')
    expect(patternCall.data.title).toBe(COPY.title)
    expect(patternCall.data.body).toBe(COPY.body)
    expect(patternCall.data.weeklyWindowKey).toBe(patternCycleKey())
    expect(patternCall.data.contextJson.eventKey).toBe(VERDICT.eventKey)
    expect(patternCall.data.contextJson.templateId).toBe('pattern-warmth')

    const markerCall = createMock.mock.calls[1]?.[0]
    expect(markerCall.data.cadence).toBe('pattern-eval')
    expect(markerCall.data.title).toBe('')
    expect(markerCall.data.body).toBe('')
    expect(markerCall.data.weeklyWindowKey).toBe(patternCycleKey())
    expect(markerCall.data.contextJson.activeEventKey).toBe(VERDICT.eventKey)
    expect(markerCall.data.contextJson.activeEventKeys).toEqual([VERDICT.eventKey])
    expect(markerCall.data.contextJson.activeTemplateId).toBe('pattern-warmth')
    expect(markerCall.data.contextJson.activeTemplateIds).toEqual(['pattern-warmth'])
    expect(markerCall.data.contextJson.entryCount).toBe(70)
  })

  it('Given six distinct vetted survivors, should persist the top five and keep the legacy first key', async () => {
    getOneMock.mockResolvedValue(null)
    countRecentEntriesMock.mockResolvedValue(70)
    assemblePatternInputMock.mockResolvedValue(patternInputFor('full'))
    const ranked = Array.from({ length: 6 }, (_, index) => ({
      ...VERDICT,
      eventKey: `event-${index}`,
      contextJson: { ...VERDICT.contextJson, eventKey: `event-${index}` },
    }))
    detectPatternsMock.mockReturnValue(ranked)
    getPatternCopyMock.mockReturnValue(COPY)

    await new DispatchPatternIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(createMock).toHaveBeenCalledTimes(6)
    const calls = createMock.mock.calls.map(([args]) => args.data)
    expect(calls.slice(0, 5).map((data) => data.weeklyWindowKey)).toEqual([
      patternCycleKey(),
      `${patternCycleKey()}:1`,
      `${patternCycleKey()}:2`,
      `${patternCycleKey()}:3`,
      `${patternCycleKey()}:4`,
    ])
    expect(calls[5].contextJson.activeEventKey).toBe('event-0')
    expect(calls[5].contextJson.activeEventKeys).toEqual(ranked.slice(0, 5).map((row) => row.eventKey))
  })

  it('Given an already stored top survivor, should confirm it in the marker and store the next one', async () => {
    getOneMock.mockResolvedValue(null)
    countRecentEntriesMock.mockResolvedValue(70)
    assemblePatternInputMock.mockResolvedValue(patternInputFor('full'))
    const second = { ...VERDICT, eventKey: 'event-second' }
    detectPatternsMock.mockReturnValue([VERDICT, second])
    getPatternCopyMock.mockReturnValue(COPY)
    getManyMock.mockResolvedValue([{
      createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      contextJson: { eventKey: VERDICT.eventKey },
    }])

    await new DispatchPatternIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(createMock).toHaveBeenCalledTimes(2)
    expect(createMock.mock.calls[0]?.[0].data.contextJson.eventKey).toBe(second.eventKey)
    expect(createMock.mock.calls[1]?.[0].data.contextJson.activeEventKeys).toEqual([
      VERDICT.eventKey,
      second.eventKey,
    ])
  })

  it('Given no surfacing verdict (silence), should write only the marker with a null activeEventKey', async () => {
    getOneMock.mockResolvedValue(null)
    countRecentEntriesMock.mockResolvedValue(70)
    assemblePatternInputMock.mockResolvedValue(patternInputFor('full'))
    detectPatternsMock.mockReturnValue([])

    await new DispatchPatternIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(getPatternCopyMock).not.toHaveBeenCalled()
    expect(createMock).toHaveBeenCalledTimes(1)
    const markerCall = createMock.mock.calls[0]?.[0]
    expect(markerCall.data.cadence).toBe('pattern-eval')
    expect(markerCall.data.contextJson.activeEventKey).toBeNull()
    expect(markerCall.data.contextJson.activeTemplateId).toBeNull()
  })

  it('Given a verdict whose eventKey surfaced within the last 35 days, should suppress the new row but still record the marker as active', async () => {
    getOneMock.mockResolvedValue(null)
    countRecentEntriesMock.mockResolvedValue(70)
    assemblePatternInputMock.mockResolvedValue(patternInputFor('full'))
    detectPatternsMock.mockReturnValue([VERDICT])
    getPatternCopyMock.mockReturnValue(COPY)
    getManyMock.mockResolvedValue([
      {
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        contextJson: { eventKey: VERDICT.eventKey },
      },
    ])

    await new DispatchPatternIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(createMock).toHaveBeenCalledTimes(1)
    const markerCall = createMock.mock.calls[0]?.[0]
    expect(markerCall.data.cadence).toBe('pattern-eval')
    expect(markerCall.data.contextJson.activeEventKey).toBe(VERDICT.eventKey)
  })

  it('Given a marker already exists for the current cycle, should no-op entirely (idempotent within cycle)', async () => {
    getOneMock.mockResolvedValue({
      id: 'marker-1',
      cadence: 'pattern-eval',
      weeklyWindowKey: patternCycleKey(),
    })

    await new DispatchPatternIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(countRecentEntriesMock).not.toHaveBeenCalled()
    expect(assemblePatternInputMock).not.toHaveBeenCalled()
    expect(createMock).not.toHaveBeenCalled()
  })

  it('Given a verdict with no copy in any locale (e.g. pattern-pressure, unvetted everywhere), should treat it as silence (marker only, null activeEventKey) even after trying the English fallback', async () => {
    getOneMock.mockResolvedValue(null)
    countRecentEntriesMock.mockResolvedValue(70)
    assemblePatternInputMock.mockResolvedValue(patternInputFor('full'))
    detectPatternsMock.mockReturnValue([VERDICT])
    getPatternCopyMock.mockReturnValue(undefined)

    await new DispatchPatternIfDueUseCase().execute({ userId: 'user-1', locale: 'es' })

    expect(getPatternCopyMock).toHaveBeenCalledWith(VERDICT, 'es')
    expect(getPatternCopyMock).toHaveBeenCalledWith(VERDICT, 'en')
    expect(createMock).toHaveBeenCalledTimes(1)
    const markerCall = createMock.mock.calls[0]?.[0]
    expect(markerCall.data.cadence).toBe('pattern-eval')
    expect(markerCall.data.contextJson.activeEventKey).toBeNull()
  })

  it('Given a verdict with no copy for the dispatch locale but vetted copy in English, should store the row in English rather than suppress the cycle', async () => {
    getOneMock.mockResolvedValue(null)
    countRecentEntriesMock.mockResolvedValue(70)
    assemblePatternInputMock.mockResolvedValue(patternInputFor('full'))
    detectPatternsMock.mockReturnValue([VERDICT])
    getPatternCopyMock.mockImplementation((_verdict: unknown, lang: string) =>
      lang === 'en' ? COPY : undefined,
    )

    await new DispatchPatternIfDueUseCase().execute({ userId: 'user-1', locale: 'es' })

    expect(createMock).toHaveBeenCalledTimes(2)
    const patternCall = createMock.mock.calls[0]?.[0]
    expect(patternCall.data.locale).toBe('en')
    expect(patternCall.data.title).toBe(COPY.title)
    expect(patternCall.data.body).toBe(COPY.body)

    const markerCall = createMock.mock.calls[1]?.[0]
    expect(markerCall.data.contextJson.activeEventKey).toBe(VERDICT.eventKey)
  })

  it('Given a verdict already vetted at the dispatch locale, should never call getPatternCopy for the English fallback', async () => {
    getOneMock.mockResolvedValue(null)
    countRecentEntriesMock.mockResolvedValue(70)
    assemblePatternInputMock.mockResolvedValue(patternInputFor('full'))
    detectPatternsMock.mockReturnValue([VERDICT])
    getPatternCopyMock.mockReturnValue(COPY)

    await new DispatchPatternIfDueUseCase().execute({ userId: 'user-1', locale: 'es' })

    expect(getPatternCopyMock).toHaveBeenCalledTimes(1)
    expect(getPatternCopyMock).toHaveBeenCalledWith(VERDICT, 'es')
    const patternCall = createMock.mock.calls[0]?.[0]
    expect(patternCall.data.locale).toBe('es')
  })

  it('Given a pattern-moon-sign verdict with no detail, should treat it as silence (marker only, null activeEventKey) rather than leak an uninterpolated placeholder', async () => {
    getOneMock.mockResolvedValue(null)
    countRecentEntriesMock.mockResolvedValue(70)
    assemblePatternInputMock.mockResolvedValue(patternInputFor('full'))
    const moonSignVerdict: PatternVerdict = {
      ...VERDICT,
      templateId: 'pattern-moon-sign',
      eventKey: 'moon-sign:higher:same-day',
      variable: 'moon-sign',
    }
    detectPatternsMock.mockReturnValue([moonSignVerdict])
    getPatternCopyMock.mockReturnValue({ title: 'Under ${sign}', body: 'Days lean heavier under ${sign}.' })

    await new DispatchPatternIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(createMock).toHaveBeenCalledTimes(1)
    const markerCall = createMock.mock.calls[0]?.[0]
    expect(markerCall.data.cadence).toBe('pattern-eval')
    expect(markerCall.data.contextJson.activeEventKey).toBeNull()
  })

  const SECOND_VERDICT: PatternVerdict = {
    templateId: 'pattern-pressure',
    eventKey: 'pressure:higher:same-day',
    variable: 'pressure',
    direction: 'higher',
    lagFrame: 'same-day',
    moodTarget: 'intensity',
    contextJson: {
      schemaKind: 'pattern-audit',
      manifestVersion: 1,
      rho: 0.3,
      p: 0.03,
      q: 0.04,
      n: 65,
      windowDays: 120,
      halfSplit: { a: 0.3, b: 0.33 },
      coverage: 0.7,
      templateId: 'pattern-pressure',
      variable: 'pressure',
      direction: 'higher',
      lagFrame: 'same-day',
      requiredTier: 'core',
    },
    priority: 0.09,
  }

  it('Given a top survivor whose copy is unvetted (e.g. pattern-pressure) alongside a second survivor with vetted copy, should fall through and serve the second', async () => {
    getOneMock.mockResolvedValue(null)
    countRecentEntriesMock.mockResolvedValue(70)
    assemblePatternInputMock.mockResolvedValue(patternInputFor('full'))
    detectPatternsMock.mockReturnValue([SECOND_VERDICT, VERDICT])
    getPatternCopyMock.mockImplementation((verdict: PatternVerdict) =>
      verdict.templateId === SECOND_VERDICT.templateId ? undefined : COPY,
    )

    await new DispatchPatternIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(createMock).toHaveBeenCalledTimes(2)
    const patternCall = createMock.mock.calls[0]?.[0]
    expect(patternCall.data.contextJson.templateId).toBe('pattern-warmth')
    expect(patternCall.data.contextJson.eventKey).toBe(VERDICT.eventKey)

    const markerCall = createMock.mock.calls[1]?.[0]
    expect(markerCall.data.contextJson.activeEventKey).toBe(VERDICT.eventKey)
    expect(markerCall.data.contextJson.activeTemplateId).toBe('pattern-warmth')
  })

  it('Given every ranked survivor is copyless, should serve nothing but still write the evaluation marker (keyed to the fixed evaluation cycle, not a re-runnable cooldown)', async () => {
    getOneMock.mockResolvedValue(null)
    countRecentEntriesMock.mockResolvedValue(70)
    assemblePatternInputMock.mockResolvedValue(patternInputFor('full'))
    detectPatternsMock.mockReturnValue([SECOND_VERDICT, VERDICT])
    getPatternCopyMock.mockReturnValue(undefined)

    await new DispatchPatternIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(createMock).toHaveBeenCalledTimes(1)
    const markerCall = createMock.mock.calls[0]?.[0]
    expect(markerCall.data.cadence).toBe('pattern-eval')
    expect(markerCall.data.contextJson.activeEventKey).toBeNull()
    expect(markerCall.data.contextJson.activeTemplateId).toBeNull()
    expect(markerCall.data.weeklyWindowKey).toBe(patternCycleKey())
  })

  it('Given a free user, should assemble and record tier "free" without ever widening to the premium manifest', async () => {
    getOneMock.mockResolvedValue(null)
    countRecentEntriesMock.mockResolvedValue(70)
    const freeInput = patternInputFor('free')
    assemblePatternInputMock.mockResolvedValue(freeInput)
    detectPatternsMock.mockReturnValue([])

    await new DispatchPatternIfDueUseCase().execute({ userId: 'user-1', locale: 'en' })

    expect(detectPatternsMock).toHaveBeenCalledWith(freeInput)
    const markerCall = createMock.mock.calls[0]?.[0]
    expect(markerCall.data.contextJson.tier).toBe('free')
  })
})

describe('[dispatch-pattern-if-due constants]', () => {
  it("Given the engine's own entry gate, should be mirrored by the server's maturity gate at the same literal value", () => {
    expect(MATURITY_MIN_ENTRIES).toBe(45)
    expect(GATES.globalMinEntries).toBe(45)
    expect(MATURITY_MIN_ENTRIES).toBe(GATES.globalMinEntries)
  })

  it('Given the shipping evaluation cadence, should key the cycle to a fixed seven days', () => {
    expect(CYCLE_DAYS).toBe(7)
    const msPerDay = 24 * 60 * 60 * 1000
    const cycleStart = new Date(
      Math.floor(new Date('2026-08-27T12:00:00.000Z').getTime() / msPerDay / 7) * 7 * msPerDay,
    )
    const keyAtDay = (offsetDays: number): string =>
      patternCycleKey(new Date(cycleStart.getTime() + offsetDays * msPerDay))

    expect(keyAtDay(6)).toBe(keyAtDay(0))
    expect(keyAtDay(7)).not.toBe(keyAtDay(0))
  })
})
