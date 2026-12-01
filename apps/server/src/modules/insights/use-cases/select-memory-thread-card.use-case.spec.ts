import { describe, expect, it, vi, beforeEach } from 'vitest'

const getUniqueMock = vi.fn()
const recentForUserMock = vi.fn()
const findRelevantLabelsMock = vi.fn()

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = getUniqueMock
  },
}))

vi.mock('../repositories/user-memory-fact.repository', () => ({
  UserMemoryFactRepository: class {
    recentForUser = recentForUserMock
  },
}))

vi.mock('../../day-page/repositories/thread-choice.repository', () => ({
  ThreadChoiceRepository: class {
    findRelevantLabels = findRelevantLabelsMock
  },
}))

const { SelectMemoryThreadCardUseCase, THREAD_CARD_LABEL_MAX_CHARS, threadCardAgeBucket } = await import(
  './select-memory-thread-card.use-case'
)

const NOW = new Date('2026-08-19T00:00:00.000Z')
const DAY_MS = 24 * 60 * 60 * 1000
const daysAgo = (n: number): Date => new Date(NOW.getTime() - n * DAY_MS)

const premiumUser = { isPremium: true, trialEndsAt: null, resurfacingEnabled: true }
const freeUser = { isPremium: false, trialEndsAt: null, resurfacingEnabled: true }

const row = (overrides: {
  moodEntryId: string
  capturedAt: Date
  keywords?: string[]
  label?: string
  feeling?: string
}) => ({
  moodEntryId: overrides.moodEntryId,
  keywords: overrides.keywords ?? ['job loss'],
  moodSignal: null,
  themes: [],
  openThread: { label: overrides.label ?? 'the job', feeling: overrides.feeling ?? 'dread' },
  moodEntry: { capturedAt: overrides.capturedAt },
})

describe('[SelectMemoryThreadCardUseCase]', () => {
  beforeEach(() => {
    getUniqueMock.mockReset()
    recentForUserMock.mockReset()
    findRelevantLabelsMock.mockReset().mockResolvedValue([])
  })

  it('Given a free user, should return null without querying facts', async () => {
    getUniqueMock.mockResolvedValue(freeUser)

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result).toBeNull()
    expect(recentForUserMock).not.toHaveBeenCalled()
  })

  it('Given a trialing user, should behave as premium', async () => {
    getUniqueMock.mockResolvedValue({
      isPremium: false,
      trialEndsAt: new Date(Date.now() + 5 * DAY_MS),
      resurfacingEnabled: true,
    })
    recentForUserMock.mockResolvedValue([row({ moodEntryId: 'e1', capturedAt: daysAgo(9) })])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result).not.toBeNull()
  })

  it('Given resurfacingEnabled is false, should return null', async () => {
    getUniqueMock.mockResolvedValue({ ...premiumUser, resurfacingEnabled: false })

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result).toBeNull()
    expect(recentForUserMock).not.toHaveBeenCalled()
  })

  it('Given no facts at all, should return null', async () => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result).toBeNull()
  })

  it('Given facts with no open threads, should return null', async () => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([
      { moodEntryId: 'e1', keywords: [], moodSignal: null, themes: [], openThread: null, moodEntry: { capturedAt: daysAgo(9) } },
    ])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result).toBeNull()
  })

  it('Given the most recent occurrence is 6 days old, should return null (below the 7-day floor)', async () => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([row({ moodEntryId: 'e1', capturedAt: daysAgo(6) })])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result).toBeNull()
  })

  it('Given the most recent occurrence is exactly 7 days old, should return a card', async () => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([row({ moodEntryId: 'e1', capturedAt: daysAgo(7) })])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result?.ageInDays).toBe(7)
    expect(result?.ageBucket).toBe('week')
  })

  it('Given the most recent occurrence is 61 days old, should return null (above the 60-day ceiling)', async () => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([row({ moodEntryId: 'e1', capturedAt: daysAgo(61) })])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result).toBeNull()
  })

  it('Given the most recent occurrence is exactly 60 days old, should return a card', async () => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([row({ moodEntryId: 'e1', capturedAt: daysAgo(60) })])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result?.ageInDays).toBe(60)
    expect(result?.ageBucket).toBe('month')
  })

  it('Given two qualifying threads, should choose the more recently-occurring one', async () => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([
      row({ moodEntryId: 'thread-a', capturedAt: daysAgo(40), keywords: ['a place'], label: 'a place' }),
      row({ moodEntryId: 'thread-b', capturedAt: daysAgo(10), keywords: ['a friend'], label: 'a friend' }),
    ])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result?.label).toBe('a friend')
  })

  it('Given occurrences at 20 and 9 days, should report the 9-day age, week bucket, and the 9-day entry as source', async () => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([
      row({ moodEntryId: 'e-old', capturedAt: daysAgo(20), keywords: ['job loss'] }),
      row({ moodEntryId: 'e-new', capturedAt: daysAgo(9), keywords: ['job loss'] }),
    ])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result?.ageInDays).toBe(9)
    expect(result?.ageBucket).toBe('week')
    expect(result?.sourceEntryId).toBe('e-new')
  })

  it.each([
    [7, 'week'],
    [13, 'week'],
    [14, 'two-weeks'],
    [27, 'two-weeks'],
    [28, 'weeks'],
    [41, 'weeks'],
    [42, 'month'],
    [60, 'month'],
  ])('Given age %i days, should return bucket %s', async (age, bucket) => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([row({ moodEntryId: 'e1', capturedAt: daysAgo(age) })])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result?.ageBucket).toBe(bucket)
  })

  it('Given a label with trailing punctuation, should strip it while preserving accents and capitals', async () => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([
      row({ moodEntryId: 'e1', capturedAt: daysAgo(9), label: 'perder el trabajo.' }),
    ])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result?.label).toBe('perder el trabajo')
  })

  it('Given a punctuation-only label, should skip to the next qualifying group', async () => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([
      row({ moodEntryId: 'e-bad', capturedAt: daysAgo(9), keywords: ['bad'], label: '...' }),
      row({ moodEntryId: 'e-good', capturedAt: daysAgo(20), keywords: ['good'], label: 'a real thread' }),
    ])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result?.label).toBe('a real thread')
  })

  it('Given a 41-character label, should skip to the next group; given exactly 40, should return it', async () => {
    const label41 = 'a'.repeat(41)
    const label40 = 'b'.repeat(THREAD_CARD_LABEL_MAX_CHARS)

    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([
      row({ moodEntryId: 'e-long', capturedAt: daysAgo(9), keywords: ['long'], label: label41 }),
      row({ moodEntryId: 'e-fits', capturedAt: daysAgo(20), keywords: ['fits'], label: label40 }),
    ])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result?.label).toBe(label40)
  })

  it('Given a three-occurrence group, should return occurrence ids newest-first and threadKey = the earliest id', async () => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([
      row({ moodEntryId: 'e-old', capturedAt: daysAgo(30), keywords: ['job loss'] }),
      row({ moodEntryId: 'e-mid', capturedAt: daysAgo(15), keywords: ['job loss'] }),
      row({ moodEntryId: 'e-new', capturedAt: daysAgo(9), keywords: ['job loss'] }),
    ])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result?.threadKey).toBe('e-old')
    expect(result?.occurrenceEntryIds).toEqual(['e-new', 'e-mid', 'e-old'])
    expect(result?.sourceEntryId).toBe('e-new')
  })

  it('Given the repository rejects, should return null', async () => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockRejectedValue(new Error('db down'))

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result).toBeNull()
  })

  it('Given a fact 62 days old with no other qualifying facts, should exclude it via the in-memory filter and return null', async () => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([row({ moodEntryId: 'e1', capturedAt: daysAgo(62) })])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result).toBeNull()
  })
})

describe('[threadCardAgeBucket]', () => {
  it.each([
    [7, 'week'],
    [13, 'week'],
    [14, 'two-weeks'],
    [27, 'two-weeks'],
    [28, 'weeks'],
    [41, 'weeks'],
    [42, 'month'],
    [60, 'month'],
  ])('Given age %i days, should return %s', (age, bucket) => {
    expect(threadCardAgeBucket(age)).toBe(bucket)
  })

  it('Given the only qualifying thread is the one she keeps or just dropped, should offer no card', async () => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([row({ moodEntryId: 'e1', capturedAt: daysAgo(9), label: 'The job' })])
    findRelevantLabelsMock.mockResolvedValue(['the job'])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result).toBeNull()
    expect(findRelevantLabelsMock).toHaveBeenCalledWith('user-1', daysAgo(14))
  })

  it('Given a different thread than the kept one, should still offer it', async () => {
    getUniqueMock.mockResolvedValue(premiumUser)
    recentForUserMock.mockResolvedValue([row({ moodEntryId: 'e1', capturedAt: daysAgo(9), label: 'the job' })])
    findRelevantLabelsMock.mockResolvedValue(['the move'])

    const result = await new SelectMemoryThreadCardUseCase().execute('user-1', NOW)

    expect(result).toMatchObject({ label: 'the job', sourceEntryId: 'e1' })
  })
})
