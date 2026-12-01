import { FormatRegistry, Type } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'
import { Models } from '../index'
FormatRegistry.Set('date', (s) => /^\d{4}-\d{2}-\d{2}$/.test(s))
FormatRegistry.Set('date-time', (s) => Number.isFinite(Date.parse(s)))
const dream = {
  id: 'd',
  userId: 'u',
  localDayKey: '2026-10-29',
  capturedAt: '2026-10-29T08:00:00Z',
  moodSlot: 2,
  descriptor: 'quiet',
  text: 'a dream',
  createdAt: '2026-10-29T08:00:00Z',
  updatedAt: '2026-10-29T08:00:00Z',
}
describe('additive dream wire', () => {
  it.each([500, 501, 5000, 5001])('validates the %i boundary', (length) => {
    const text = 'a'.repeat(length)
    expect(
      Value.Check(Models.CreateDreamEntryInput, {
        moodSlot: 2,
        descriptor: 'quiet',
        text,
        capturedAt: dream.capturedAt,
      }),
    ).toBe(length <= 5000)
    expect(Value.Check(Models.UpdateDreamEntryInput, { text })).toBe(length <= 5000)
    expect(Value.Check(Models.DreamEntry, { ...dream, text })).toBe(length <= 5000)
  })
  it('preserves the shipped array, create and PATCH fixtures', () => {
    expect(Value.Decode(Type.Array(Models.DreamEntry), [dream])).toEqual([dream])
    expect(Value.Encode(Models.DreamEntry, dream)).toEqual(dream)
    expect(
      Value.Check(Models.GetDreamEntriesQuery, { from: dream.localDayKey, to: dream.localDayKey }),
    ).toBe(true)
    expect(Value.Check(Models.UpdateDreamEntryInput, { descriptor: 'bright' })).toBe(true)
  })
  it('encodes unknown safety and dream corrections additively', () => {
    expect(Value.Check(Models.ExportDream, { ...dream, safetyFlag: null, screenedAt: null })).toBe(
      true,
    )
    const label = {
      kind: 'person',
      key: 'ana',
      display: 'Ana',
      createdAt: dream.createdAt,
      lastSeenAt: dream.createdAt,
      mentions: [],
      dreamMentions: [
        {
          dreamEntryId: 'd',
          mention: 'Ana',
          span: 'Ana was there',
          capturedAt: dream.capturedAt,
          removed: true,
          removedAt: dream.createdAt,
          staleAt: null,
        },
      ],
    }
    expect(Value.Encode(Models.ExportLabel, label)).toEqual(label)
  })
  it('keeps dream and day source discriminants without invented intensity', () => {
    const row = {
      kind: 'dream',
      dreamEntryId: 'd',
      capturedAt: dream.capturedAt,
      localDayKey: dream.localDayKey,
      moodSlot: 2,
      descriptor: 'quiet',
      span: 'Ana',
    }
    expect(Value.Check(Models.LabelSourceRow, row)).toBe(true)
    expect(Value.Encode(Models.LabelSourceRow, row)).toEqual(row)
    expect(Value.Check(Models.LabelSourceRow, { ...row, kind: 'day' })).toBe(false)
  })
  it('caps new pages and cards while legacy lists accept no extras', () => {
    expect(Value.Check(Models.GetDreamEntriesQuery, { withLabels: true, limit: 31 })).toBe(false)
    expect(
      Value.Check(Models.DiaryCard, {
        localDayKey: null,
        title: null,
        labels: Array(4).fill({ labelId: 'x', kind: 'person', key: 'ana', display: 'Ana' }),
      }),
    ).toBe(false)
    expect(
      Value.Check(Models.DreamPage, {
        dream,
        labels: [],
        support: false,
        extractionState: 'unavailable',
        before: null,
        after: null,
      }),
    ).toBe(true)
  })
})
