import { beforeEach, describe, expect, it, vi } from 'vitest'
const entry = vi.fn()
const fact = vi.fn()
const find = vi.fn()
const drop = vi.fn()
vi.mock('../../mood-entry/repositories/mood-entry.repository', () => ({ MoodEntryRepository: class { getUnique = entry } }))
vi.mock('../../insights/repositories/user-memory-fact.repository', () => ({ UserMemoryFactRepository: class { getOne = fact } }))
vi.mock('../repositories/thread-choice.repository', () => ({ ThreadChoiceRepository: class { findByEntry = find; dropOffer = drop } }))
const { DropThreadOfferUseCase } = await import('./drop-thread-offer.use-case')
const now = new Date('2026-10-29T10:00:00Z')

describe('drop an unchosen offer', () => {
  beforeEach(() => {
    for (const mock of [entry, fact, find, drop]) mock.mockReset()
    entry.mockResolvedValue({ userId: 'u' })
    fact.mockResolvedValue({ openThread: { label: 'the move.' } })
    find.mockResolvedValue(null)
  })
  it('tombstones an offer before a ThreadChoice exists', async () => {
    await new DropThreadOfferUseCase().execute('u', 'e', now)
    expect(drop).toHaveBeenCalledExactlyOnceWith('u', 'e', 'the move', now)
  })
  it('is idempotent, preserving the first drop and making no further write', async () => {
    find.mockResolvedValue({ droppedAt: now, label: 'the move' })
    await new DropThreadOfferUseCase().execute('u', 'e', now)
    expect(drop).not.toHaveBeenCalled()
    expect(fact).not.toHaveBeenCalled()
  })
  it.each([null, { userId: 'other' }])('denies a missing or foreign source with a 404 and no fact read/write', async (source) => {
    entry.mockResolvedValue(source)
    await expect(new DropThreadOfferUseCase().execute('u', 'e', now)).rejects.toMatchObject({ statusCode: 404 })
    expect(fact).not.toHaveBeenCalled()
    expect(find).not.toHaveBeenCalled()
    expect(drop).not.toHaveBeenCalled()
  })
  it('rejects a day that offered no thread', async () => {
    fact.mockResolvedValue({ openThread: null })
    await expect(new DropThreadOfferUseCase().execute('u', 'e', now)).rejects.toMatchObject({ statusCode: 404 })
    expect(drop).not.toHaveBeenCalled()
  })
  it('also drops a kept thread using its frozen label', async () => {
    find.mockResolvedValue({ label: 'the move', droppedAt: null })
    await new DropThreadOfferUseCase().execute('u', 'e', now)
    expect(drop).toHaveBeenCalledWith('u', 'e', 'the move', now)
    expect(fact).not.toHaveBeenCalled()
  })
})
