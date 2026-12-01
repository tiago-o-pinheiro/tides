import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'

const moodGetUniqueMock = vi.fn()
const moodGetManyMock = vi.fn()
const userGetUniqueMock = vi.fn()
const insightCreateMock = vi.fn()
const insightGetManyMock = vi.fn()
const memoryRecordMock = vi.fn()
const getMemoryExtractionMock = vi.fn()
const getInsightWithRetryMock = vi.fn()
const getMindsetMock = vi.fn()
const callAiRawMock = vi.fn()
const threadChoiceGetOneMock = vi.fn()
const labelLiveForEntriesMock = vi.fn()

vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    getUnique = moodGetUniqueMock
    getMany = moodGetManyMock
  },
}))

vi.mock('../../day-page/repositories/thread-choice.repository', () => ({
  ThreadChoiceRepository: class {
    getOne = threadChoiceGetOneMock
  },
}))

vi.mock('../../day-page/repositories/label-mention.repository', () => ({
  LabelMentionRepository: class {
    liveForEntries = labelLiveForEntriesMock
  },
}))

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = userGetUniqueMock
  },
}))

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    create = insightCreateMock
    getMany = insightGetManyMock
  },
}))

vi.mock('../repositories/user-memory-fact.repository', () => ({
  UserMemoryFactRepository: class {
    recordWithoutRemovedThemes = memoryRecordMock
  },
}))

vi.mock('../../../services/ai/get-memory-extraction', () => ({
  getMemoryExtraction: getMemoryExtractionMock,
}))

vi.mock('./assemble-memory-context', async () => ({
  ...(await vi.importActual<typeof import('./assemble-memory-context')>('./assemble-memory-context')),
  assembleMemoryContext: vi.fn(async () => ({ openThreads: [] })),
  renderedThreadPhrases: vi.fn(() => []),
}))

vi.mock('../../../services/ai/ai-client', async () => ({
  ...(await vi.importActual<typeof import('../../../services/ai/ai-client')>('../../../services/ai/ai-client')),
  callAiRaw: callAiRawMock,
  isAiConfigured: () => true,
}))

vi.mock('./_ai-retry', () => ({
  getInsightWithRetry: getInsightWithRetryMock,
  getAiResultWithRetry: (_label: string, attemptCall: () => Promise<unknown>) => attemptCall(),
}))

vi.mock('../../../services/ai/get-mindset', () => ({
  getMindset: getMindsetMock,
}))

vi.mock('../../../services/ai/canned-fallback', () => ({
  buildCannedFallback: () => ({ title: 'canned title', body: 'canned body' }),
}))

vi.mock('../../../services/ai/mindset-fallback', () => ({
  buildMindsetFallback: () => ({ title: 'canned mindset', body: 'canned mindset body' }),
}))

vi.mock('./dispatch-pattern-if-due.use-case', async () => ({
  ...(await vi.importActual<typeof import('./dispatch-pattern-if-due.use-case')>(
    './dispatch-pattern-if-due.use-case',
  )),
  DispatchPatternIfDueUseCase: class {
    execute = vi.fn(async () => undefined)
  },
}))

vi.mock('./dispatch-weekly-if-due.use-case', () => ({
  DispatchWeeklyIfDueUseCase: class {
    execute = vi.fn(async () => undefined)
  },
}))

vi.mock('./dispatch-leaning-if-due.use-case', () => ({
  DispatchLeaningIfDueUseCase: class {
    execute = vi.fn(async () => undefined)
  },
}))

vi.mock('./resolve-moon-recurrence.use-case', () => ({
  ResolveMoonRecurrenceUseCase: class {
    execute = vi.fn(async () => undefined)
  },
}))

vi.mock('../../awareness/use-cases/refresh-awareness.use-case', async () => ({
  ...(await vi.importActual<typeof import('../../awareness/use-cases/refresh-awareness.use-case')>(
    '../../awareness/use-cases/refresh-awareness.use-case',
  )),
  RefreshAwarenessUseCase: class {
    execute = vi.fn(async () => undefined)
  },
}))

const { DispatchInsightUseCase } = await import('./dispatch-insight.use-case')

const RESUMED_CHOICE = {
  label: 'la mudanza',
  moodEntryId: 'entry-elsewhere',
  chosenAt: new Date('2026-10-12T10:00:00.000Z'),
  createdAt: new Date('2026-10-12T09:00:00.000Z'),
}

const NOW = new Date('2026-10-20T19:00:00.000Z')
const DAY_MS = 86_400_000
const QUOTED = 'No sé si llamarla o esperar a que se le pase.'
const STRANDS = ['la llamada de Laura esta tarde', 'el domingo sin nombrar']

const ENTRY = {
  id: 'entry-today',
  userId: 'user-1',
  intensity: 3,
  moodSlot: 2,
  descriptor: 'removida',
  reflection: 'Laura me ha llamado. Hemos hablado de todo menos de la comida del domingo.',
  capturedAt: NOW,
  localDayKey: '2026-10-20',
  safetyFlag: false,
  moonPhase: { phase: 'waxing-crescent', illumination: 0.3 },
  astroSnapshot: null,
  weatherSnapshot: null,
}

const historyRow = (id: string, daysBefore: number, overrides: Record<string, unknown> = {}) => ({
  id,
  capturedAt: new Date(NOW.getTime() - daysBefore * DAY_MS),
  localDayKey: new Date(NOW.getTime() - daysBefore * DAY_MS).toISOString().slice(0, 10),
  descriptor: 'triste',
  intensity: 4,
  reflection: `Laura no me habla desde la comida del domingo. ${QUOTED}`,
  safetyFlag: false,
  weatherSnapshot: null,
  memoryFact: { keywords: ['Laura', 'comida del domingo'], openThread: null },
  ...overrides,
})

const priorRow = (daysBefore: number, overrides: Record<string, unknown> = {}) => ({
  moodEntryId: `prior-${daysBefore}`,
  createdAt: new Date(NOW.getTime() - daysBefore * DAY_MS),
  source: 'ai',
  title: `Lectura ${daysBefore}`,
  body: `Un día ${daysBefore}. Otra frase.`,
  contextJson: {},
  readingJson: null,
  ...overrides,
})

const USER = {
  language: 'es',
  isPremium: false,
  trialEndsAt: null,
  foundingMember: true,
  aiReflectionsEnabled: true,
}

const readingResponse = (overrides: Record<string, unknown> = {}) =>
  JSON.stringify({
    care: false,
    strands: STRANDS,
    title: 'La llamada de Laura, sin el domingo',
    paragraphs: [
      'Laura te ha llamado esta tarde, y habéis hablado de todo menos de la comida del domingo.',
      'Hoy ya os habláis, y el domingo sigue sin nombrarse.',
    ],
    echo: {
      same: 'Laura y la comida del domingo',
      ref: 'A2',
      text: 'a sentence the model made up',
      lead: 'Hace dos semanas, Laura no te hablaba desde la comida.',
      after: 1,
    },
    question: '¿Qué te gustaría decir tú primero?',
    ...overrides,
  })

const logMock = () =>
  ({ info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() }) as unknown as FastifyBaseLogger & {
    info: ReturnType<typeof vi.fn>
    warn: ReturnType<typeof vi.fn>
  }

const dispatch = async (kind: 'reflection' | 'mindset' = 'reflection', log?: FastifyBaseLogger) => {
  if (kind === 'mindset') moodGetUniqueMock.mockResolvedValue({ ...ENTRY, reflection: '' })
  return new DispatchInsightUseCase().execute({ moodEntryId: ENTRY.id, userId: 'user-1', kind, log })
}

const created = () => insightCreateMock.mock.calls[0]![0].data as Record<string, unknown>

const userMessage = () => callAiRawMock.mock.calls[0]![1] as string

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(NOW)
  vi.stubEnv('ADMIN_EMAILS', 'tiago@example.com')
  vi.stubEnv('DAILY_READING', 'all')
  moodGetUniqueMock.mockReset().mockResolvedValue(ENTRY)
  moodGetManyMock.mockReset().mockResolvedValue([historyRow('entry-two-weeks', 14)])
  userGetUniqueMock.mockReset().mockImplementation(async ({ select }: { select: Record<string, unknown> }) =>
    Object.keys(select).length === 1 && select.email ? { email: 'someone@example.com' } : USER,
  )
  insightCreateMock.mockReset().mockResolvedValue({ id: 'insight-1' })
  insightGetManyMock.mockReset().mockResolvedValue([priorRow(1), priorRow(2)])
  memoryRecordMock.mockReset().mockImplementation(async (fact: unknown) => fact)
  getMemoryExtractionMock.mockReset().mockResolvedValue({
    keywords: ['Laura', 'comida del domingo'],
    moodSignal: 'unsettled-and-mixed',
    themes: ['family'],
    openThread: null,
  })
  getInsightWithRetryMock.mockReset().mockResolvedValue({ title: 'ai title', body: 'ai body' })
  getMindsetMock.mockReset().mockResolvedValue({ title: 'ai mindset', body: 'ai mindset body' })
  callAiRawMock.mockReset().mockResolvedValue(readingResponse())
  threadChoiceGetOneMock.mockReset().mockResolvedValue(null)
  labelLiveForEntriesMock.mockReset().mockResolvedValue([])
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

describe('[DispatchInsightUseCase] daily reading flag off', () => {
  it.each([[undefined], ['off'], ['on'], ['true']])(
    'Given DAILY_READING=%s, should take the shipped daily path and store no reading',
    async (value) => {
      if (value === undefined) vi.stubEnv('DAILY_READING', undefined)
      else vi.stubEnv('DAILY_READING', value)

      await dispatch()

      expect(callAiRawMock).not.toHaveBeenCalled()
      expect(getInsightWithRetryMock).toHaveBeenCalledOnce()
      expect('readingJson' in created()).toBe(false)
      expect(insightGetManyMock).not.toHaveBeenCalled()
      expect(userGetUniqueMock).toHaveBeenCalledOnce()
    },
  )

  it('Given admins mode and a person who is not an admin, should send the shipped path exactly what flag-off sends', async () => {
    vi.stubEnv('DAILY_READING', undefined)
    await dispatch()
    const offCall = getInsightWithRetryMock.mock.calls[0]
    const offStored = insightCreateMock.mock.calls[0]

    getInsightWithRetryMock.mockClear()
    insightCreateMock.mockClear()
    vi.stubEnv('DAILY_READING', 'admins')
    await dispatch()

    expect(callAiRawMock).not.toHaveBeenCalled()
    expect(getInsightWithRetryMock.mock.calls[0]).toEqual(offCall)
    expect(insightCreateMock.mock.calls[0]).toEqual(offStored)
  })

  it('Given flag off on a mindset dispatch, should send the shipped mindset input with no reading extras', async () => {
    vi.stubEnv('DAILY_READING', 'off')

    await dispatch('mindset')

    expect('reading' in (getMindsetMock.mock.calls[0]![0] as object)).toBe(false)
    expect((created().contextJson as Record<string, unknown>).prompt).toBeUndefined()
    expect(insightGetManyMock).not.toHaveBeenCalled()
  })
})

describe('[DispatchInsightUseCase] daily reading reach', () => {
  it('Given admins mode and an admin, should take the reading path', async () => {
    vi.stubEnv('DAILY_READING', 'admins')
    userGetUniqueMock.mockImplementation(async ({ select }: { select: Record<string, unknown> }) =>
      Object.keys(select).length === 1 ? { email: ' Tiago@Example.com ' } : USER,
    )

    await dispatch()

    expect(callAiRawMock).toHaveBeenCalledOnce()
    expect(getInsightWithRetryMock).not.toHaveBeenCalled()
  })
})

describe('[DispatchInsightUseCase] daily reading path', () => {
  it('Given an entry, should run the extraction before the reading call', async () => {
    await dispatch()

    expect(getMemoryExtractionMock).toHaveBeenCalledOnce()
    expect(getMemoryExtractionMock.mock.invocationCallOrder[0]!).toBeLessThan(
      callAiRawMock.mock.invocationCallOrder[0]!,
    )
  })

  it('Given the entry resumed a kept thread, should carry the resumed-entry line once with the label', async () => {
    threadChoiceGetOneMock.mockResolvedValue(RESUMED_CHOICE)

    await dispatch()

    expect(threadChoiceGetOneMock).toHaveBeenCalledWith({
      where: { userId: 'user-1', resumedInEntryId: ENTRY.id, moodEntry: { safetyFlag: false } },
    })
    expect(userMessage().split('"Retomando: la mudanza"')).toHaveLength(2)
    expect(userMessage()).toContain('For this resumed entry,')
  })

  it('Given the entry resumed a kept thread, should read the thread choice after the extraction and before the reading call', async () => {
    threadChoiceGetOneMock.mockResolvedValue(RESUMED_CHOICE)

    await dispatch()

    const lookupOrder = threadChoiceGetOneMock.mock.invocationCallOrder[0]!
    expect(lookupOrder).toBeGreaterThan(getMemoryExtractionMock.mock.invocationCallOrder[0]!)
    expect(lookupOrder).toBeLessThan(callAiRawMock.mock.invocationCallOrder[0]!)
  })

  it('Given today labels, should send them as one Labels line in the person\'s locale', async () => {
    labelLiveForEntriesMock.mockImplementation(async (_userId: string, ids: string[]) =>
      ids.includes(ENTRY.id)
        ? [
            {
              moodEntryId: ENTRY.id,
              mention: 'Laura',
              span: 'Laura me ha llamado.',
              label: { id: 'l-laura', kind: 'person', key: 'laura', display: 'Laura' },
            },
          ]
        : [],
    )

    await dispatch()

    expect(userMessage()).toContain('Labels: Laura\n')
  })

  it('Given an earlier entry that shares a live label with today, should offer it', async () => {
    moodGetManyMock.mockResolvedValue([
      historyRow('entry-label', 20, {
        reflection: 'Laura vino a casa. Cenamos.',
        memoryFact: { keywords: [], openThread: null, themes: [] },
      }),
    ])
    labelLiveForEntriesMock.mockImplementation(async (_userId: string, ids: string[]) =>
      ids.flatMap((id) => [
        {
          moodEntryId: id,
          mention: 'Laura',
          span: id === ENTRY.id ? 'Laura me ha llamado.' : 'Laura vino a casa.',
          label: { id: 'l-laura', kind: 'person', key: 'laura', display: 'Laura' },
        },
      ]),
    )
    getMemoryExtractionMock.mockResolvedValue({ keywords: [], moodSignal: null, themes: [], openThread: null })

    await dispatch()

    expect(userMessage()).toContain('A1 "Laura vino a casa."')
  })

  it('Given the entry resumed a kept thread, should send the Returning to line and offer its source first', async () => {
    threadChoiceGetOneMock.mockResolvedValue({ ...RESUMED_CHOICE, moodEntryId: 'entry-two-weeks' })

    await dispatch()

    expect(userMessage()).toContain('Returning to (they chose this): "la mudanza", kept')
    expect(userMessage()).toContain('[A] hace dos semanas')
  })

  it('Given the entry resumed nothing, should send no resumed-entry line', async () => {
    await dispatch()

    expect(userMessage()).not.toContain('Retomando')
  })

  it('Given a matching earlier entry, should offer it as numbered sentences with words for when', async () => {
    await dispatch()

    expect(userMessage()).toContain(`[A] hace dos semanas\nA1 "Laura no me habla desde la comida del domingo."\nA2 "${QUOTED}"`)
    expect(userMessage()).toContain('Size: short')
    expect(userMessage()).not.toContain('2026-10-06')
  })

  it('Given a reading with an echo, should store the sentence verbatim from the entry and never the model\'s text', async () => {
    await dispatch()

    expect(created().readingJson).toEqual({
      version: 1,
      paragraphs: [
        'Laura te ha llamado esta tarde, y habéis hablado de todo menos de la comida del domingo.',
        'Hoy ya os habláis, y el domingo sigue sin nombrarse.',
      ],
      echo: {
        text: QUOTED,
        moodEntryId: 'entry-two-weeks',
        localDayKey: '2026-10-06',
        lead: 'Hace dos semanas, Laura no te hablaba desde la comida.',
        after: 1,
      },
      question: '¿Qué te gustaría decir tú primero?',
      care: false,
    })
    expect(JSON.stringify(created())).not.toContain('a sentence the model made up')
  })

  it('Given a lead that repeats the quoted sentence, should store and compose the when-words in its place', async () => {
    callAiRawMock.mockResolvedValue(
      readingResponse({
        echo: {
          same: 'Laura y la comida del domingo',
          ref: 'A2',
          lead: 'Hace dos semanas no sabías si llamarla o esperar a que se le pasara.',
          after: 1,
        },
      }),
    )

    await dispatch()

    expect(created().readingJson).toMatchObject({ echo: { text: QUOTED, lead: 'Hace dos semanas:' } })
    expect(String(created().body).split('\n\n').slice(0, 2)).toEqual([
      'Laura te ha llamado esta tarde, y habéis hablado de todo menos de la comida del domingo.',
      `Hace dos semanas: «${QUOTED}»`,
    ])
  })

  it('Given strands in the response, should store and log none of them', async () => {
    const log = logMock()

    await dispatch('reflection', log)

    const everything = JSON.stringify([created(), log.info.mock.calls, log.warn.mock.calls])
    for (const strand of STRANDS) expect(everything).not.toContain(strand)
    expect(everything).not.toContain('strands')
    expect(everything).not.toContain('Laura y la comida del domingo')
  })

  it('Given a reading, should compose the body shipped clients read, quote and all', async () => {
    await dispatch()

    expect(created()).toMatchObject({
      source: 'ai',
      title: 'La llamada de Laura, sin el domingo',
      body: [
        'Laura te ha llamado esta tarde, y habéis hablado de todo menos de la comida del domingo.',
        `Hace dos semanas, Laura no te hablaba desde la comida. «${QUOTED}»`,
        'Hoy ya os habláis, y el domingo sigue sin nombrarse.',
        '¿Qué te gustaría decir tú primero?',
      ].join('\n\n'),
    })
  })

  it('Given care, should store care with no echo and no question, and never log the care marker', async () => {
    callAiRawMock.mockResolvedValue(readingResponse({ care: true }))
    const log = logMock()

    await dispatch('reflection', log)

    expect(created().readingJson).toMatchObject({ care: true, echo: null, question: null })
    expect(JSON.stringify(log.info.mock.calls)).not.toContain('ai.reading.care')
  })

  it('Given the provider fails, should store the canned fallback and no reading', async () => {
    callAiRawMock.mockResolvedValue(null)

    await dispatch()

    expect(created()).toMatchObject({ source: 'canned', title: 'canned title', body: 'canned body' })
    expect('readingJson' in created()).toBe(false)
  })

  it('Given the previous reading carried an echo, should still offer earlier passages today', async () => {
    insightGetManyMock.mockResolvedValue([
      priorRow(1, {
        readingJson: {
          version: 1,
          paragraphs: ['p'],
          echo: { text: 't', moodEntryId: 'elsewhere', localDayKey: '2026-10-01', lead: 'l', after: 1 },
          question: null,
          care: false,
        },
      }),
    ])

    await dispatch()

    expect(userMessage()).toContain('Earlier, in their words')
  })

  it('Given the previous reading quoted a sentence of the matching entry, should offer only its other sentences', async () => {
    insightGetManyMock.mockResolvedValue([
      priorRow(1, {
        readingJson: {
          version: 1,
          paragraphs: ['p'],
          echo: { text: QUOTED, moodEntryId: 'earlier', localDayKey: '2026-10-06', lead: 'l', after: 1 },
          question: null,
          care: false,
        },
      }),
    ])

    await dispatch()

    expect(userMessage()).toContain('A1 "Laura no me habla desde la comida del domingo."')
    expect(userMessage()).not.toContain(`"${QUOTED}"`)
  })

  it('Given the matching earlier entry was flagged, should never offer it', async () => {
    moodGetManyMock.mockResolvedValue([historyRow('entry-two-weeks', 14, { safetyFlag: true })])

    await dispatch()

    expect(userMessage()).not.toContain(QUOTED)
  })

  it('Given recent readings, should send their titles, openings and questions', async () => {
    insightGetManyMock.mockResolvedValue([
      priorRow(1, {
        title: 'Una comida larga',
        readingJson: { version: 1, paragraphs: ['Una comida larga con las compañeras.'], echo: null, question: '¿De qué os reísteis?', care: false },
      }),
    ])

    await dispatch()

    expect(userMessage()).toContain(
      '- title "Una comida larga" · began "Una comida larga con las compañeras." · asked "¿De qué os reísteis?"',
    )
  })

  it('Given a mindset dispatch, should send the recent mindset titles and mark the prompt version', async () => {
    insightGetManyMock.mockResolvedValue([
      priorRow(1, { title: 'Casi medianoche', contextJson: { kind: 'mindset' } }),
      priorRow(2, { title: 'Una lectura', contextJson: {} }),
    ])

    await dispatch('mindset')

    expect(getMindsetMock.mock.calls[0]![0]).toMatchObject({ reading: { recentTitles: ['Casi medianoche'] } })
    expect(created().contextJson).toMatchObject({ prompt: 'reading-v3' })
  })
})
