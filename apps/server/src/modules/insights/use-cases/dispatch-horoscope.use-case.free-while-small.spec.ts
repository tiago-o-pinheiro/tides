import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { FormatRegistry } from '@sinclair/typebox'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const getUniqueMock = vi.fn()
const getOneMock = vi.fn()
const createMock = vi.fn()
const getHoroscopeMock = vi.fn()

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = getUniqueMock
  },
}))

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getOne = getOneMock
    create = createMock
    update = vi.fn()
  },
}))

vi.mock('../../../services/ai/get-horoscope', () => ({
  getHoroscope: getHoroscopeMock,
}))

vi.mock('../../../services/ai/canned-horoscope-fallback', () => ({
  buildCannedHoroscopeFallback: () => ({ title: 'Canned', body: 'Collective' }),
}))

vi.mock('@tides/insights', () => ({
  buildWeeklyDigest: vi.fn(() => ({ tier: 'full' })),
}))

const { DispatchHoroscopeUseCase } = await import('./dispatch-horoscope.use-case')

const validDigest = (): Record<string, unknown> => ({
  tier: 'full',
  weekStart: '2026-07-06T00:00:00.000Z',
  weekEnd: '2026-07-13T00:00:00.000Z',
  sunSeason: { sign: 'Cancer' },
  transits: [],
  lunation: null,
  mercuryStation: null,
  cuspUncertainBodies: [],
})

const freeUserNoTrialNoFounding = (): Record<string, unknown> => ({
  language: 'es',
  isPremium: false,
  trialEndsAt: null,
  foundingMember: false,
  natalChart: null,
  birthDate: new Date('1990-01-01T00:00:00.000Z'),
  birthTime: '12:00',
  birthPlace: 'Barcelona, Spain',
  birthPlaceLat: 41.38,
  birthPlaceLng: 2.17,
  locationLat: null,
  locationLng: null,
  astrologyEnabled: true,
})

describe('[DispatchHoroscopeUseCase] TIDES_PLUS_FREE_WHILE_SMALL is on', () => {
  beforeEach(() => {
    getUniqueMock.mockReset()
    getOneMock.mockReset().mockResolvedValue(null)
    createMock.mockReset().mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
      id: 'horo-1',
      userId: 'user-1',
      moodEntryId: null,
      cadence: data['cadence'] ?? 'horoscope',
      source: data['source'] ?? 'ai',
      locale: data['locale'] ?? 'es',
      title: data['title'] ?? 'T',
      body: data['body'] ?? 'B',
      contextJson: data['contextJson'] ?? null,
      weeklyWindowKey: data['weeklyWindowKey'] ?? null,
      civilDayKey: null,
      templateId: null,
      createdAt: new Date('2026-07-06T05:00:00.000Z'),
    }))
    getHoroscopeMock.mockReset().mockResolvedValue({ title: 'Semana', body: 'Cuerpo', source: 'ai' })
    vi.stubEnv('TIDES_PLUS_FREE_WHILE_SMALL', 'true')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('Given a user with isPremium false, no trial, and no founding-member flag, should not return null', async () => {
    getUniqueMock.mockResolvedValue(freeUserNoTrialNoFounding())

    const result = await new DispatchHoroscopeUseCase().execute('user-1', validDigest())

    expect(result).not.toBeNull()
    expect(getHoroscopeMock).toHaveBeenCalledTimes(1)
  })
})
