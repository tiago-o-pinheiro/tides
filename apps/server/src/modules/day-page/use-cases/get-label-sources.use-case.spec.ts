import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'
const spies = vi.hoisted(() => ({ label: vi.fn(), page: vi.fn() }))
vi.mock('../repositories/user-label.repository', () => ({
  UserLabelRepository: class {
    getUnique = spies.label
  },
}))
vi.mock('../repositories/label-sources.repository', async (original) => ({
  ...(await original<object>()),
  LabelSourcesRepository: class {
    page = spies.page
  },
}))
import {
  GetLabelSourcesUseCase,
  encodeSourceCursor,
  decodeSourceCursor,
  compareSources,
} from './get-label-sources.use-case'
import { sourceBounds } from '../repositories/label-sources.repository'
FormatRegistry.Set('date-time', (s) => Number.isFinite(Date.parse(s)))
const capturedAt = '2026-10-29T09:00:00.000Z'
const source = (kind: 'day' | 'dream', id: string) => ({
  id,
  row:
    kind === 'day'
      ? {
          kind,
          moodEntryId: `entry-${id}`,
          capturedAt,
          localDayKey: '2026-10-29',
          moodSlot: 2,
          descriptor: 'quiet',
          intensity: 3,
          span: 'Ana',
        }
      : {
          kind,
          dreamEntryId: `dream-${id}`,
          capturedAt,
          localDayKey: '2026-10-29',
          moodSlot: 2,
          descriptor: 'quiet',
          span: 'Ana',
        },
})
beforeEach(() => {
  spies.label
    .mockReset()
    .mockResolvedValue({ id: 'label', userId: 'owner', kind: 'person', key: 'ana', display: 'Ana' })
  spies.page.mockReset().mockResolvedValue([])
})
describe('mixed sources keyset', () => {
  it('queries two bounded tables, merges tied timestamps by kind then mention id', async () => {
    spies.page.mockImplementation(async (_u, _l, kind) =>
      kind === 'day'
        ? [source('day', 'a'), source('day', 'z')]
        : [source('dream', 'a'), source('dream', 'z')],
    )
    const result = await new GetLabelSourcesUseCase().execute('owner', 'label', { limit: 3 })
    expect(result.rows.map((row) => row.kind)).toEqual(['day', 'day', 'dream'])
    expect(spies.page).toHaveBeenNthCalledWith(1, 'owner', 'label', 'day', null, 4)
    expect(spies.page).toHaveBeenNthCalledWith(2, 'owner', 'label', 'dream', null, 4)
    expect(decodeSourceCursor('owner', 'label', result.nextCursor!)).toMatchObject({
      kind: 'dream',
      id: 'a',
    })
    expect(result.rows[2]).not.toHaveProperty('intensity')
    expect(result.rows[2]).not.toHaveProperty('moodEntryId')
  })
  it.each(['user', 'label', 'version', 'malformed'])('rejects %s cursor scope', (scope) => {
    let cursor = encodeSourceCursor('owner', 'label', { kind: 'day', id: 'a', capturedAt })
    if (scope === 'version')
      cursor = Buffer.from(
        JSON.stringify({
          version: 2,
          userId: 'owner',
          labelId: 'label',
          capturedAt,
          kind: 'day',
          id: 'a',
        }),
      ).toString('base64url')
    if (scope === 'malformed') cursor = 'bad'
    expect(() =>
      decodeSourceCursor(
        scope === 'user' ? 'foreign' : 'owner',
        scope === 'label' ? 'other' : 'label',
        cursor,
      ),
    ).toThrow()
  })
  it('returns 404 for a foreign label before touching histories', async () => {
    spies.label.mockResolvedValue({ userId: 'foreign' })
    await expect(new GetLabelSourcesUseCase().execute('owner', 'label', {})).rejects.toMatchObject({
      statusCode: 404,
    })
    expect(spies.page).not.toHaveBeenCalled()
  })
  it('passes identical exclusive cursor bounds to both tables', async () => {
    const after = { kind: 'day' as const, id: 'z', capturedAt }
    const cursor = encodeSourceCursor('owner', 'label', after)
    const page = await new GetLabelSourcesUseCase().execute('owner', 'label', { cursor, limit: 30 })
    expect(page.nextCursor).toBeNull()
    for (const call of spies.page.mock.calls) {
      expect(call[3]).toMatchObject(after)
      expect(call[4]).toBe(31)
    }
    const sql = sourceBounds('dream', after)
    expect(sql.text).toContain('m."capturedAt" <')
    expect(sql.text).toContain('m."id" >')
  })
  it('has a total comparator across kinds and older instants', () => {
    expect(compareSources(source('day', 'z'), source('dream', 'a'))).toBeLessThan(0)
    const older = source('day', 'a')
    older.row.capturedAt = '2026-10-28T00:00:00Z'
    expect(compareSources(older, source('dream', 'a'))).toBeGreaterThan(0)
  })
})
