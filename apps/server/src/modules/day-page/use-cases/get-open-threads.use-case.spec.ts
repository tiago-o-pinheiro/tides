import { beforeEach, describe, expect, it, vi } from 'vitest'
const list = vi.fn()
vi.mock('../repositories/open-threads.repository', () => ({ OpenThreadsRepository: class { list = list } }))
const { GetOpenThreadsUseCase } = await import('./get-open-threads.use-case')
const now = new Date('2026-10-29T10:00:00Z')
const row = (label: string) => ({ sourceEntryId: label, label, state: 'open', threadId: null, capturedAt: now })

describe('open thread composition', () => {
  beforeEach(() => list.mockReset().mockResolvedValue([]))
  it('returns no thread on the first day without a fact', async () => {
    expect(await new GetOpenThreadsUseCase().execute('u', 2, now)).toEqual({ items: [], nextCursor: null })
  })
  it('uses the source/chosen 14-day window, one read and a cap of two', async () => {
    list.mockResolvedValue([row('the move.'), row('the job'), row('the trip')])
    const result = await new GetOpenThreadsUseCase().execute('u', 2, now)
    expect(list).toHaveBeenCalledExactlyOnceWith('u', new Date('2026-10-15T10:00:00Z'), now)
    expect(result.items.map((item) => item.label)).toEqual(['the move', 'the job'])
    expect(result.items[0]?.capturedAt).toBe(now.toISOString())
    expect(result.nextCursor).toBeNull()
  })
  it('respects a requested single thread and omits malformed extraction labels', async () => {
    list.mockResolvedValue([row('x'.repeat(41)), row('  '), row('the move'), row('the job')])
    expect((await new GetOpenThreadsUseCase().execute('u', 1, now)).items.map((item) => item.label)).toEqual(['the move'])
  })
})
