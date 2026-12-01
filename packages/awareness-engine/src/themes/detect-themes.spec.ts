import { describe, expect, it } from 'vitest'
import type { AwarenessEvent, LabelSignalSpec } from '../types'
import { detectThemes } from './detect-themes'

const DAY = 86_400_000
const ASOF = '2025-06-30T12:00:00.000Z'
const asOfMs = Date.parse(ASOF)
const signal: LabelSignalSpec = { key: 'note.tag', eventKind: 'note', labelField: 'tag' }

const eventAt = (id: string, ageDays: number, labels: Record<string, readonly string[]> | undefined, kind = 'note'): AwarenessEvent => ({
  id,
  at: new Date(asOfMs - ageDays * DAY).toISOString(),
  kind,
  measures: {},
  ...(labels === undefined ? {} : { labels }),
})

const tagged = (id: string, ageDays: number, tags: readonly string[]) => eventAt(id, ageDays, { tag: tags })

describe('[detectThemes]', () => {
  it('Given an event without the family, should leave it out of the denominator', () => {
    const events = [
      tagged('a', 1, ['x']),
      tagged('b', 2, ['x']),
      tagged('c', 3, ['x']),
      tagged('d', 4, ['y']),
      eventAt('unknown-1', 5, undefined),
      eventAt('unknown-2', 6, { other: ['x'] }),
    ]
    const [theme] = detectThemes({ events, signal, asOf: ASOF })
    expect(theme).toMatchObject({ label: 'x', count: 3, share: 0.75 })
  })

  it('Given an event with an empty family, should count it in the denominator', () => {
    const events = [
      tagged('a', 1, ['x']),
      tagged('b', 2, ['x']),
      tagged('c', 3, ['x']),
      tagged('d', 4, []),
    ]
    expect(detectThemes({ events, signal, asOf: ASOF })[0]).toMatchObject({ label: 'x', share: 0.75 })
  })

  it('Given a label under the count threshold, should omit it', () => {
    const events = [tagged('a', 1, ['x']), tagged('b', 2, ['x'])]
    expect(detectThemes({ events, signal, asOf: ASOF })).toEqual([])
  })

  it('Given a label under the share threshold, should omit it', () => {
    const events = [
      ...Array.from({ length: 3 }, (_, index) => tagged(`r${index}`, index + 1, ['rare'])),
      ...Array.from({ length: 22 }, (_, index) => tagged(`c${index}`, index + 5, ['common'])),
    ]
    expect(detectThemes({ events, signal, asOf: ASOF }).map((theme) => theme.label)).toEqual(['common'])
    expect(detectThemes({ events, signal, asOf: ASOF, minShare: 0.1 }).map((theme) => theme.label)).toEqual(['common', 'rare'])
  })

  it('Given duplicate labels inside one event, should count the event once', () => {
    const events = [tagged('a', 1, ['x', 'x', 'x']), tagged('b', 2, ['x']), tagged('c', 3, ['x'])]
    expect(detectThemes({ events, signal, asOf: ASOF })[0]).toMatchObject({ count: 3 })
  })

  it('Given events inside and outside the recent window, should count the recent ones', () => {
    const events = [tagged('a', 1, ['x']), tagged('b', 13.9, ['x']), tagged('c', 14, ['x']), tagged('d', 40, ['x'])]
    expect(detectThemes({ events, signal, asOf: ASOF })[0]).toMatchObject({ count: 4, recentCount: 2 })
  })

  it('Given events outside the window, the future, or another kind, should ignore them', () => {
    const events = [
      tagged('old', 180, ['x']),
      tagged('future', -1, ['x']),
      eventAt('other', 1, { tag: ['x'] }, 'dream'),
      tagged('a', 1, ['x']),
      tagged('b', 2, ['x']),
      tagged('c', 3, ['x']),
    ]
    expect(detectThemes({ events, signal, asOf: ASOF })[0]).toMatchObject({ count: 3, share: 1 })
  })

  it('Given several themes, should order by count then label', () => {
    const events = [
      ...Array.from({ length: 4 }, (_, index) => tagged(`b${index}`, index + 1, ['beta'])),
      ...Array.from({ length: 4 }, (_, index) => tagged(`a${index}`, index + 5, ['alpha'])),
      ...Array.from({ length: 5 }, (_, index) => tagged(`g${index}`, index + 9, ['gamma'])),
    ]
    expect(detectThemes({ events, signal, asOf: ASOF }).map((theme) => theme.label)).toEqual(['gamma', 'alpha', 'beta'])
  })

  it('Given a theme, should list its events in time order with first and last seen', () => {
    const events = [tagged('c', 1, ['x']), tagged('a', 9, ['x']), tagged('b', 5, ['x'])]
    const [theme] = detectThemes({ events, signal, asOf: ASOF })
    expect(theme!.id).toBe('theme:note.tag:x')
    expect(theme!.type).toBe('theme')
    expect(theme!.evidence).toEqual([
      { kind: 'event', id: 'a', role: 'sample' },
      { kind: 'event', id: 'b', role: 'sample' },
      { kind: 'event', id: 'c', role: 'sample' },
    ])
    expect(theme!.firstSeenAt).toBe(events[1]!.at)
    expect(theme!.lastSeenAt).toBe(events[0]!.at)
    expect('confidence' in theme!).toBe(false)
  })

  it('Given shuffled input, should return the same themes and leave the input untouched', () => {
    const events = Array.from({ length: 12 }, (_, index) => tagged(`e${index}`, index + 1, index % 2 === 0 ? ['x'] : ['y']))
    const snapshot = JSON.stringify(events)
    const forward = detectThemes({ events, signal, asOf: ASOF })
    const reversed = detectThemes({ events: [...events].reverse(), signal, asOf: ASOF })
    expect(reversed).toEqual(forward)
    expect(JSON.stringify(events)).toBe(snapshot)
  })

  it('Given an invalid asOf, should return nothing', () => {
    expect(detectThemes({ events: [tagged('a', 1, ['x'])], signal, asOf: 'nope' })).toEqual([])
  })
})
