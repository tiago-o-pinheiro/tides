import { FormatRegistry } from '@sinclair/typebox'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => /^\d{4}-\d{2}-\d{2}$/.test(value))

const spies = vi.hoisted(() => ({
  dreamGetUnique: vi.fn(),
  dreamUpdate: vi.fn(),
  screenSelfHarm: vi.fn(),
  fetch: vi.fn(),
}))

vi.mock('../repositories/dream-entry.repository', () => ({
  DreamEntryInclude: {},
  DreamEntryRepository: class {
    getUnique = spies.dreamGetUnique
    update = spies.dreamUpdate
    saveTextEdit = async (_user: string, _existing: unknown, data: Record<string, unknown>) => spies.dreamUpdate({ where: { id: 'dream-1' }, data })
  },
}))

vi.mock('../../../services/ai/moderation-client', () => ({
  screenSelfHarm: spies.screenSelfHarm,
}))

import { UpdateDreamEntryUseCase } from './update-dream-entry.use-case'

const NOW = new Date('2026-10-09T20:00:00.000Z')
const TODAY = { from: '2026-10-08T22:00:00.000Z', to: '2026-10-09T22:00:00.000Z' }
const YESTERDAY = { from: '2026-10-07T22:00:00.000Z', to: '2026-10-08T22:00:00.000Z' }

const kept = {
  id: 'dream-1',
  userId: 'user-1',
  localDayKey: '2026-10-09',
  capturedAt: new Date('2026-10-09T07:29:00.000Z'),
  moodSlot: 3,
  descriptor: 'calm',
  text: 'the sea',
  createdAt: new Date('2026-10-09T07:29:01.000Z'),
  updatedAt: new Date('2026-10-09T07:29:01.000Z'),
}

describe('[UpdateDreamEntryUseCase]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    vi.stubGlobal('fetch', spies.fetch)
    for (const spy of Object.values(spies)) spy.mockReset()
    spies.dreamGetUnique.mockResolvedValue(kept)
    spies.dreamUpdate.mockImplementation(async ({ data }: { data: Record<string, unknown> }) => ({
      ...kept,
      ...data,
      updatedAt: NOW,
    }))
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it("Given today's dream, should change only the fields sent", async () => {
    const dream = await new UpdateDreamEntryUseCase().execute(
      'user-1',
      'dream-1',
      { text: 'the sea, and a door' },
      TODAY,
    )

    expect(spies.dreamUpdate).toHaveBeenCalledWith({
      where: { id: 'dream-1' },
      data: { text: 'the sea, and a door' },
    })
    expect(dream.text).toBe('the sea, and a door')
    expect(dream.descriptor).toBe('calm')
  })

  it('Given an edit, should neither screen the text nor reach the network', async () => {
    await new UpdateDreamEntryUseCase().execute('user-1', 'dream-1', { text: 'a door' }, TODAY)

    expect(spies.screenSelfHarm).not.toHaveBeenCalled()
    expect(spies.fetch).not.toHaveBeenCalled()
  })

  it('Given a dream from an earlier day, should refuse the edit as moments do', async () => {
    spies.dreamGetUnique.mockResolvedValue({
      ...kept,
      localDayKey: '2026-10-08',
      capturedAt: new Date('2026-10-08T07:29:00.000Z'),
    })

    await expect(
      new UpdateDreamEntryUseCase().execute('user-1', 'dream-1', { text: 'x' }, TODAY),
    ).rejects.toMatchObject({ code: 'PAST_ENTRY_LOCKED', statusCode: 403 })
    expect(spies.dreamUpdate).not.toHaveBeenCalled()
  })

  it('Given a window that no longer contains now, should refuse the edit', async () => {
    await expect(
      new UpdateDreamEntryUseCase().execute('user-1', 'dream-1', { text: 'x' }, YESTERDAY),
    ).rejects.toMatchObject({ code: 'PAST_ENTRY_LOCKED' })
  })

  it("Given someone else's dream, should answer as if it did not exist", async () => {
    spies.dreamGetUnique.mockResolvedValue({ ...kept, userId: 'user-2' })

    await expect(
      new UpdateDreamEntryUseCase().execute('user-1', 'dream-1', { text: 'x' }, TODAY),
    ).rejects.toMatchObject({ code: 'NOT_FOUND', statusCode: 404 })
  })

  it('Given nothing to change, should refuse before reading the row', async () => {
    await expect(
      new UpdateDreamEntryUseCase().execute('user-1', 'dream-1', {}, TODAY),
    ).rejects.toMatchObject({ code: 'EMPTY_UPDATE' })
    expect(spies.dreamGetUnique).not.toHaveBeenCalled()
  })

  it('Given text emptied to whitespace, should refuse it', async () => {
    await expect(
      new UpdateDreamEntryUseCase().execute('user-1', 'dream-1', { text: '  ' }, TODAY),
    ).rejects.toMatchObject({ code: 'EMPTY_DREAM' })
  })
})
