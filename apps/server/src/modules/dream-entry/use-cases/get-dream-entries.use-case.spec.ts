import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value))

const dreamGetMany = vi.hoisted(() => vi.fn())

vi.mock('../repositories/dream-entry.repository', () => ({
  DreamEntryInclude: {},
  DreamEntryRepository: class {
    getMany = dreamGetMany
  },
}))

import { GetDreamEntriesUseCase, MAX_DREAMS_PER_REQUEST } from './get-dream-entries.use-case'

const row = (localDayKey: string) => ({
  id: `dream-${localDayKey}`,
  userId: 'user-1',
  localDayKey,
  capturedAt: new Date(`${localDayKey}T07:00:00.000Z`),
  moodSlot: 1,
  descriptor: 'steady',
  text: 'a field of wheat',
  createdAt: new Date(`${localDayKey}T07:00:01.000Z`),
  updatedAt: new Date(`${localDayKey}T07:00:01.000Z`),
})

describe('[GetDreamEntriesUseCase]', () => {
  beforeEach(() => {
    dreamGetMany.mockReset().mockResolvedValue([row('2026-10-09'), row('2026-10-02')])
  })

  it('Given both bounds, should read only that inclusive span of days, newest first', async () => {
    await new GetDreamEntriesUseCase().execute('user-1', { from: '2026-10-01', to: '2026-10-09' })

    expect(dreamGetMany).toHaveBeenCalledWith({
      where: { userId: 'user-1', localDayKey: { gte: '2026-10-01', lte: '2026-10-09' } },
      orderBy: { localDayKey: 'desc' },
      take: MAX_DREAMS_PER_REQUEST,
    })
  })

  it('Given no bounds, should read every dream the user kept', async () => {
    await new GetDreamEntriesUseCase().execute('user-1', {})

    expect(dreamGetMany.mock.calls[0]?.[0]).toMatchObject({ where: { userId: 'user-1' } })
    expect(dreamGetMany.mock.calls[0]?.[0].where).not.toHaveProperty('localDayKey')
  })

  it('Given only an upper bound, should read everything up to and including it', async () => {
    await new GetDreamEntriesUseCase().execute('user-1', { to: '2026-09-30' })

    expect(dreamGetMany.mock.calls[0]?.[0].where).toEqual({
      userId: 'user-1',
      localDayKey: { lte: '2026-09-30' },
    })
  })

  it('Given stored rows, should answer with the wire shape', async () => {
    const dreams = await new GetDreamEntriesUseCase().execute('user-1', {})

    expect(dreams[0]).toEqual({
      id: 'dream-2026-10-09',
      userId: 'user-1',
      localDayKey: '2026-10-09',
      capturedAt: '2026-10-09T07:00:00.000Z',
      moodSlot: 1,
      descriptor: 'steady',
      text: 'a field of wheat',
      createdAt: '2026-10-09T07:00:01.000Z',
      updatedAt: '2026-10-09T07:00:01.000Z',
    })
  })
})
