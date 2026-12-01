import { FormatRegistry } from '@sinclair/typebox'
import { Value } from '@sinclair/typebox/value'
import { describe, expect, it } from 'vitest'
import { Models, EchoesOverview, OpenThreads } from '../..'

FormatRegistry.Set('date-time', (value) => Number.isFinite(Date.parse(value)))
const label = { labelId: 'l', kind: 'theme', key: 'work', display: null }
const theme = { label, span: 'work', capturedAt: '2026-10-29T12:00:00.000Z', source: { kind: 'day', id: 'e', localDayKey: null } }

describe('[3A additive contracts]', () => {
  it('exports bounded overview and open-thread contracts from both public entry points', () => {
    expect(Models.EchoesOverview).toBe(EchoesOverview)
    expect(Models.OpenThreads).toBe(OpenThreads)
    const overview = { themes: [theme], people: [label], places: [], firstDayKey: null }
    expect(Value.Check(EchoesOverview, overview)).toBe(true)
    expect(Value.Decode(EchoesOverview, Value.Encode(EchoesOverview, overview))).toEqual(overview)
    expect(Value.Check(EchoesOverview, { ...overview, themes: Array(7).fill(theme) })).toBe(false)
    expect(Value.Check(EchoesOverview, { ...overview, people: Array(9).fill(label) })).toBe(false)
    expect(Value.Check(EchoesOverview, { ...overview, places: Array(9).fill(label) })).toBe(false)
  })

  it('keeps unknown label kinds decodable and reserves dream sources without dream persistence', () => {
    expect(Value.Check(Models.LabelSummary, { ...label, kind: 'future-kind' })).toBe(true)
    expect(Value.Check(Models.EchoSource, { ...theme.source, kind: 'dream' })).toBe(true)
  })

  it('allows unchosen and kept threads without requiring fields from older contracts', () => {
    const open = { sourceEntryId: 'e', label: 'work', state: 'open', threadId: null, capturedAt: theme.capturedAt }
    const result = { items: [open, { ...open, state: 'kept', threadId: 't' }], nextCursor: null }
    expect(Value.Check(OpenThreads, result)).toBe(true)
    expect(Value.Decode(OpenThreads, Value.Encode(OpenThreads, result))).toEqual(result)
    expect(Value.Check(OpenThreads, { ...result, items: Array(3).fill(open) })).toBe(false)
    expect(Value.Check(Models.ThreadOffer, { label: 'work', state: 'kept', threadId: 't' })).toBe(true)
    expect(Value.Check(Models.KeptThread, { id: 't', label: 'work', sourceEntryId: 'e', chosenAt: theme.capturedAt })).toBe(true)
  })
})
