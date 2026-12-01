import { LEGAL_DOCUMENTS_VERSION } from '@tides/models'
import { describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  getCounts: vi.fn(),
  getSplits: vi.fn(),
  countAstrologyIntent: vi.fn(),
}))
vi.mock('../repositories/admin-features.repository', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../repositories/admin-features.repository')>()),
  AdminFeaturesRepository: class {
    getCounts = mocks.getCounts
    getSplits = mocks.getSplits
  },
}))
vi.mock('../repositories/admin-product.repository', () => ({
  AdminProductRepository: class {
    countAstrologyIntent = mocks.countAstrologyIntent
  },
}))

const { GetFeaturesUseCase } = await import('./get-features.use-case')

const now = new Date('2026-10-19T16:00:00.000Z')

describe('[GetFeaturesUseCase]', () => {
  it('Given the counts, the splits and the astrology check, should assemble the adoption block, suppressing consent standings held by one to four people', async () => {
    mocks.getCounts.mockResolvedValue({
      accounts: 8,
      aiReflectionsEnabled: 6,
      resurfacingEnabled: 7,
      dreamJournalEnabled: 6,
      foundingMembers: 5,
      awarenessGranted: 3,
      awarenessWithdrawn: 1,
      awarenessNever: 4,
      termsAcceptedCurrent: 6,
      termsDeclined: 1,
      termsPending: 1,
    })
    mocks.getSplits.mockResolvedValue([
      { kind: 'language', key: 'es', count: 4 },
      { kind: 'language', key: 'en', count: 2 },
      { kind: 'questionsConsent', key: 'granted', count: 5 },
      { kind: 'questionsConsent', key: 'never-asked', count: 1 },
      { kind: 'questionsConsent', key: 'legacy', count: 7 },
      { kind: 'reflectionLens', key: 'gestalt', count: 6 },
    ])
    mocks.countAstrologyIntent.mockResolvedValue({ effective: 2, incomplete: 1 })

    const result = await new GetFeaturesUseCase().execute(now)

    expect(mocks.countAstrologyIntent).toHaveBeenCalledWith(now)
    expect(result).toEqual({
      asOf: now.toISOString(),
      accounts: 8,
      astrologyEffective: 2,
      astrologyIncomplete: 1,
      aiReflectionsEnabled: 6,
      resurfacingEnabled: 7,
      dreamJournalEnabled: 6,
      foundingMembers: 5,
      languages: [
        { key: 'es', count: 4 },
        { key: 'en', count: 2 },
      ],
      reflectionLenses: [{ key: 'gestalt', count: 6 }],
      awarenessConsent: {
        granted: { suppressed: true },
        withdrawn: { suppressed: true },
        never: { suppressed: true },
      },
      questionsConsent: [
        { key: 'granted', value: { suppressed: false, count: 5 } },
        { key: 'refused', value: { suppressed: false, count: 0 } },
        { key: 'never-asked', value: { suppressed: true } },
        { key: 'legacy', value: { suppressed: false, count: 7 } },
      ],
      terms: { currentVersion: LEGAL_DOCUMENTS_VERSION, acceptedCurrent: 6, pending: 1, declined: 1 },
    })
  })
})
