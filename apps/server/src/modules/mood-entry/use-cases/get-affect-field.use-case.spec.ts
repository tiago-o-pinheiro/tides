import { FormatRegistry } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AffectField } from '../schemas/mood-entry.schema'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const { moodEntryGetManySpy } = vi.hoisted(() => ({
  moodEntryGetManySpy: vi.fn(),
}))

vi.mock('../repositories/mood-entry.repository', () => ({
  MoodEntryInclude: { weatherSnapshot: true },
  MoodEntryRepository: class {
    getMany = moodEntryGetManySpy
  },
}))

import { GetAffectFieldUseCase } from './get-affect-field.use-case'

type ArchiveRowOverrides = {
  id?: string
  capturedAt?: string
  intensity?: number
  moodSlot?: number | null
  descriptor?: string
}

const archiveRow = (overrides: ArchiveRowOverrides = {}) => ({
  id: overrides.id ?? 'entry-1',
  capturedAt: new Date(overrides.capturedAt ?? '2026-07-01T20:00:00.000Z'),
  intensity: overrides.intensity ?? 3,
  moodSlot: overrides.moodSlot === undefined ? null : overrides.moodSlot,
  descriptor: overrides.descriptor ?? 'okay',
})

describe('[GetAffectFieldUseCase]', () => {
  beforeEach(() => {
    moodEntryGetManySpy.mockReset()
  })

  it('Given a stored moodSlot, should return it as-is rather than re-reading the descriptor', async () => {
    moodEntryGetManySpy.mockResolvedValue([archiveRow({ moodSlot: 1, descriptor: 'sad' })])

    const field = await new GetAffectFieldUseCase().execute('user-1')

    expect(field.entries[0]?.moodSlot).toBe(1)
  })

  it('Given a null moodSlot and a descriptor in the shipped vocabulary, should recover the slot from the word', async () => {
    moodEntryGetManySpy.mockResolvedValue([
      archiveRow({ id: 'entry-en', capturedAt: '2026-07-01T20:00:00.000Z', moodSlot: null, descriptor: 'restless' }),
      archiveRow({ id: 'entry-es', capturedAt: '2026-07-02T20:00:00.000Z', moodSlot: null, descriptor: 'triste' }),
    ])

    const field = await new GetAffectFieldUseCase().execute('user-1')

    expect(field.entries.map((entry) => [entry.id, entry.moodSlot])).toEqual([
      ['entry-es', 4],
      ['entry-en', 3],
    ])
  })

  it('Given a null moodSlot and a descriptor no dictionary knows, should keep the slot null and still return the row', async () => {
    moodEntryGetManySpy.mockResolvedValue([
      archiveRow({ id: 'unplaced', moodSlot: null, descriptor: 'thunderstruck', intensity: 4 }),
    ])

    const field = await new GetAffectFieldUseCase().execute('user-1')

    expect(field.entries).toHaveLength(1)
    expect(field.entries[0]).toMatchObject({ id: 'unplaced', intensity: 4, moodSlot: null })
  })

  it('Given an entry kept with words and no mood, should leave it off the map rather than draw it as an unplaced ring', async () => {
    moodEntryGetManySpy.mockResolvedValue([
      archiveRow({ id: 'mood-less', capturedAt: '2026-07-03T20:00:00.000Z', moodSlot: null, descriptor: '', intensity: 3 }),
      archiveRow({ id: 'spaces', capturedAt: '2026-07-02T20:00:00.000Z', moodSlot: null, descriptor: '   ', intensity: 3 }),
      archiveRow({ id: 'placed', capturedAt: '2026-07-01T20:00:00.000Z', moodSlot: 2, descriptor: 'calm' }),
    ])

    const field = await new GetAffectFieldUseCase().execute('user-1')

    expect(field.entries.map((entry) => entry.id)).toEqual(['placed'])
  })

  it('Given an old free-word entry beside a mood-less one, should keep the free-word entry as an unplaced row', async () => {
    moodEntryGetManySpy.mockResolvedValue([
      archiveRow({ id: 'mood-less', capturedAt: '2026-07-02T20:00:00.000Z', moodSlot: null, descriptor: '' }),
      archiveRow({ id: 'free-word', capturedAt: '2026-07-01T20:00:00.000Z', moodSlot: null, descriptor: 'thunderstruck', intensity: 4 }),
    ])

    const field = await new GetAffectFieldUseCase().execute('user-1')

    expect(field.entries).toEqual([
      { id: 'free-word', capturedAt: '2026-07-01T20:00:00.000Z', intensity: 4, moodSlot: null },
    ])
  })

  it('Given a mood-less entry left off the map, should keep the response shape unchanged', async () => {
    moodEntryGetManySpy.mockResolvedValue([
      archiveRow({ id: 'mood-less', capturedAt: '2026-07-02T20:00:00.000Z', moodSlot: null, descriptor: '' }),
      archiveRow({ id: 'placed', capturedAt: '2026-07-01T20:00:00.000Z', moodSlot: 1, descriptor: 'sad' }),
    ])

    const field = await new GetAffectFieldUseCase().execute('user-1')

    expect(Object.keys(field).sort()).toEqual(['entries', 'truncated'])
    expect(Value.Check(AffectField, field)).toBe(true)
    expect(Object.keys(field.entries[0] ?? {}).sort()).toEqual(['capturedAt', 'id', 'intensity', 'moodSlot'])
  })

  it('Given a stored moodSlot outside the five words, should fall back to the descriptor rather than emit an unplottable slot', async () => {
    moodEntryGetManySpy.mockResolvedValue([archiveRow({ moodSlot: 9, descriptor: 'bright' })])

    const field = await new GetAffectFieldUseCase().execute('user-1')

    expect(field.entries[0]?.moodSlot).toBe(0)
  })

  it('Given an archive, should carry no descriptor and no reflection on any returned row', async () => {
    moodEntryGetManySpy.mockResolvedValue([
      archiveRow({ descriptor: 'sad' }),
      archiveRow({ id: 'entry-2', capturedAt: '2026-07-02T20:00:00.000Z', descriptor: 'bright' }),
    ])

    const field = await new GetAffectFieldUseCase().execute('user-1')

    for (const entry of field.entries) {
      expect(Object.keys(entry).sort()).toEqual(['capturedAt', 'id', 'intensity', 'moodSlot'])
    }
  })

  it('Given rows the repository returns newest first, should return the archive oldest first', async () => {
    moodEntryGetManySpy.mockResolvedValue([
      archiveRow({ id: 'newest', capturedAt: '2026-07-03T20:00:00.000Z' }),
      archiveRow({ id: 'middle', capturedAt: '2026-07-02T20:00:00.000Z' }),
      archiveRow({ id: 'oldest', capturedAt: '2026-07-01T20:00:00.000Z' }),
    ])

    const field = await new GetAffectFieldUseCase().execute('user-1')

    expect(field.entries.map((entry) => entry.id)).toEqual(['oldest', 'middle', 'newest'])
  })

  it('Given a request, should scope the query to the requesting user and select neither reflection nor weather', async () => {
    moodEntryGetManySpy.mockResolvedValue([])

    await new GetAffectFieldUseCase().execute('user-1')

    const args = moodEntryGetManySpy.mock.calls[0]?.[0] as {
      where: Record<string, unknown>
      select: Record<string, boolean>
      include?: unknown
    }
    expect(args.where).toEqual({ userId: 'user-1' })
    expect(Object.keys(args.select).sort()).toEqual([
      'capturedAt',
      'descriptor',
      'id',
      'intensity',
      'moodSlot',
    ])
    expect(args.include).toBeUndefined()
  })

  it('Given an archive within the ceiling, should report it untruncated', async () => {
    moodEntryGetManySpy.mockResolvedValue([archiveRow()])

    const field = await new GetAffectFieldUseCase().execute('user-1')

    expect(field.truncated).toBe(false)
  })

  it('Given more rows than the ceiling holds, should drop the oldest and say so rather than truncate in silence', async () => {
    const newestFirst = Array.from({ length: 4001 }, (_, index) =>
      archiveRow({
        id: `entry-${index}`,
        capturedAt: new Date(Date.UTC(2026, 0, 1) - index * 86_400_000).toISOString(),
      }),
    )
    moodEntryGetManySpy.mockResolvedValue(newestFirst)

    const field = await new GetAffectFieldUseCase().execute('user-1')

    expect(field.truncated).toBe(true)
    expect(field.entries).toHaveLength(4000)
    expect(field.entries.at(-1)?.id).toBe('entry-0')
    expect(field.entries.map((entry) => entry.id)).not.toContain('entry-4000')
  })
})
