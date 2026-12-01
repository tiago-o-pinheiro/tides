import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'

FormatRegistry.Set('date-time', () => true)
FormatRegistry.Set('date', () => true)
FormatRegistry.Set('email', () => true)

const getUniqueSpy = vi.fn()
const updateSpy = vi.fn()

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = getUniqueSpy
    update = updateSpy
  },
}))
vi.mock('./regenerate-natal-chart.use-case', () => ({
  RegenerateNatalChartUseCase: class {
    execute = vi.fn(async () => null)
  },
}))
vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({
  MoodEntryRepository: class {
    count = vi.fn(async () => 0)
  },
}))
vi.mock('../../insights/repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    deleteMany = vi.fn(async () => ({ count: 0 }))
  },
}))

import { LEGAL_DOCUMENTS_VERSION } from '@tides/models'
import { UpdateMeInput } from '../schemas/user.schema'
import { UpdateMeUseCase } from './update-me.use-case'

const USER_ID = 'user-test-id'

const row = (
  consent: { granted: boolean } = { granted: false },
  termsAcceptedVersion: string | null = LEGAL_DOCUMENTS_VERSION,
) => ({
  termsAcceptedVersion,
  id: USER_ID,
  email: 'user@example.com',
  language: 'en' as const,
  theme: 'dark' as const,
  createdAt: new Date('2026-01-01T00:00:00Z'),
  locationLabel: null,
  locationLat: null,
  locationLng: null,
  birthDate: null,
  birthTime: null,
  birthPlace: null,
  birthPlaceLat: null,
  birthPlaceLng: null,
  natalChart: null,
  name: null,
  onboardedAt: new Date('2026-01-01T00:00:00Z'),
  aiReflectionsEnabled: true,
  astrologyEnabled: false,
  awarenessConsentGrantedAt: consent.granted ? new Date('2026-10-01T00:00:00Z') : null,
  awarenessConsentVersion: consent.granted ? 'awareness-consent:1' : null,
  awarenessConsentLocale: consent.granted ? 'en' : null,
  awarenessConsentWithdrawnAt: null,
  isPremium: false,
  trialEndsAt: null,
})

beforeEach(() => {
  process.env.AWARENESS_ENABLED = '1'
  getUniqueSpy.mockReset()
  updateSpy.mockReset().mockImplementation(async () => row())
})

describe('[UpdateMeUseCase] awareness consent', () => {
  it('Given a patch, should never write a consent column', async () => {
    await new UpdateMeUseCase().execute(USER_ID, { language: 'es' })

    const data = updateSpy.mock.calls[0]?.[0].data ?? {}
    expect(Object.keys(data).filter((key) => key.startsWith('awareness'))).toEqual([])
  })

  it('Given the update schema, should carry no awareness field', () => {
    expect(Object.keys(UpdateMeInput.properties).filter((key) => key.startsWith('awareness'))).toEqual([])
  })

  it('Given a never-chosen account, should report the standing and that it may be offered', async () => {
    updateSpy.mockResolvedValueOnce(row())

    const result = await new UpdateMeUseCase().execute(USER_ID, { language: 'es' })

    expect(result.awarenessConsent).toBe('never-chosen')
    expect(result.awarenessOfferable).toBe(true)
  })

  it.each([null, 'privacy:1.11|terms:1.6'])(
    'Given Terms accepted as %s, should report that nothing may be offered',
    async (termsAcceptedVersion) => {
      updateSpy.mockResolvedValueOnce(row({ granted: false }, termsAcceptedVersion))

      const result = await new UpdateMeUseCase().execute(USER_ID, { language: 'es' })

      expect(result.awarenessOfferable).toBe(false)
    },
  )

  it('Given a granted account, should report granted', async () => {
    updateSpy.mockResolvedValueOnce(row({ granted: true }))

    const result = await new UpdateMeUseCase().execute(USER_ID, { language: 'es' })

    expect(result.awarenessConsent).toBe('granted')
  })

  it('Given the server flag off, should report that nothing may be offered', async () => {
    delete process.env.AWARENESS_ENABLED
    updateSpy.mockResolvedValueOnce(row())

    const result = await new UpdateMeUseCase().execute(USER_ID, { language: 'es' })

    expect(result.awarenessOfferable).toBe(false)
  })
})
