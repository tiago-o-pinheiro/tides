import { describe, it, expect, vi, beforeEach } from 'vitest'
import { FormatRegistry } from '@sinclair/typebox'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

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

const { GetMoonRecurrenceCardUseCase } = await import('./get-moon-recurrence-card.use-case')
const { MOON_RECURRENCE_CADENCE } = await import('./resolve-moon-recurrence.use-case')

const UNDER_A_FULL_MOON = new Date('2026-06-30T21:00:00Z')
const BETWEEN_STATIONS = new Date('2026-06-18T21:00:00Z')

const entry = (capturedAt: string, intensity: number) => ({
  id: `row-${capturedAt}`,
  capturedAt: new Date(capturedAt),
  intensity,
  moodSlot: 2,
  descriptor: 'steady',
  safetyFlag: false,
})

const THREE_FULL_MOONS = [
  entry('2026-05-31T20:00:00Z', 5),
  entry('2026-05-01T20:00:00Z', 5),
  entry('2026-04-02T05:00:00Z', 5),
]

const storedRow = (contextJson: unknown) => ({
  id: 'insight-moon-1',
  userId: 'u1',
  moodEntryId: null,
  cadence: MOON_RECURRENCE_CADENCE,
  source: 'canned',
  locale: 'en',
  title: '',
  body: '',
  weeklyWindowKey: 'full:2026-06-30',
  civilDayKey: null,
  templateId: 'moon-recurrence-full',
  contextJson,
  createdAt: new Date('2026-06-30T21:00:00.000Z'),
})

const stubStore = (existing: unknown) => {
  insightGetOneMock.mockImplementation(async (args: { where: { cadence?: string } }) =>
    args.where.cadence === MOON_RECURRENCE_CADENCE ? existing : null,
  )
}

describe('[GetMoonRecurrenceCardUseCase]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    insightCreateMock.mockResolvedValue({})
    insightUpdateMock.mockResolvedValue({})
    moodEntryGetManyMock.mockResolvedValue(THREE_FULL_MOONS)
    userGetUniqueMock.mockResolvedValue({ language: 'es', resurfacingEnabled: true })
    stubStore(null)
  })

  it('Given no station occurring, should answer null without reading the user or any entry', async () => {
    const card = await new GetMoonRecurrenceCardUseCase().execute({
      userId: 'u1',
      now: BETWEEN_STATIONS,
    })

    expect(card).toBeNull()
    expect(userGetUniqueMock).not.toHaveBeenCalled()
    expect(moodEntryGetManyMock).not.toHaveBeenCalled()
  })

  it('Given a station occurring and a row that was never written on a check-in, should derive it on the read and serve the encoded card', async () => {
    const created: { data: { contextJson: unknown } }[] = []
    insightCreateMock.mockImplementation(async (args: { data: { contextJson: unknown } }) => {
      created.push(args)
      stubStore(storedRow(args.data.contextJson))
      return {}
    })

    const card = await new GetMoonRecurrenceCardUseCase().execute({
      userId: 'u1',
      now: UNDER_A_FULL_MOON,
    })

    expect(created.length).toBeGreaterThan(0)
    expect(card?.cadence).toBe(MOON_RECURRENCE_CADENCE)
    expect(card?.contextJson?.moonRecurrence?.station).toBe('full')
    expect(card?.contextJson?.moonRecurrence?.priorInstanceCount).toBeGreaterThanOrEqual(2)
    expect(card?.contextJson?.moonRecurrence?.eligible.recurrence).toBe(true)
  })

  it('Given a derived context that is not eligible, should withhold the card rather than let the client decide', async () => {
    moodEntryGetManyMock.mockResolvedValue([entry('2026-05-31T20:00:00Z', 3)])

    const card = await new GetMoonRecurrenceCardUseCase().execute({
      userId: 'u1',
      now: UNDER_A_FULL_MOON,
    })

    expect(card).toBeNull()
  })

  it('Given the row read fails, should serve null rather than fail the page it rides on', async () => {
    insightGetOneMock.mockImplementation(async (args: { where: { cadence?: string } }) => {
      if (args.where.cadence === MOON_RECURRENCE_CADENCE) throw new Error('db is down')
      return null
    })

    const card = await new GetMoonRecurrenceCardUseCase().execute({
      userId: 'u1',
      now: UNDER_A_FULL_MOON,
    })

    expect(card).toBeNull()
  })
})
