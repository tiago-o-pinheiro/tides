import { describe, expect, it } from 'vitest'
import { MEMORY_THEMES } from '../../../services/ai/memory-vocabulary'
import { hypothesis, themeMoodHypothesis } from '../awareness.fixtures'
import { toImpression } from './to-impression'

const surfaced = (record: ReturnType<typeof hypothesis>) => ({ hypothesis: record, state: 'unverified' as const })

describe('[toImpression]', () => {
  it('Given a mood.weight shift higher, should read the dial as heavier (slot 4 is sad)', () => {
    expect(toImpression(surfaced(hypothesis()))?.sentence).toEqual({ template: 'shift.heavier' })
  })

  it('Given a mood.weight shift lower, should read it as lighter', () => {
    const lower = hypothesis({ key: 'shift:mood.weight:lower' })
    expect(toImpression(surfaced(lower))?.sentence).toEqual({ template: 'shift.lighter' })
  })

  it('Given a mood.strength shift, should return null', () => {
    const strength = hypothesis({ key: 'shift:mood.strength:higher', params: { signal: 'mood.strength' } })
    expect(toImpression(surfaced(strength))).toBeNull()
  })

  it.each(MEMORY_THEMES)('Given the theme %s, should map more and less label-shifts', (theme) => {
    const more = hypothesis({ kind: 'label-shift', key: `label-shift:memory.theme:${theme}:more`, params: { signal: 'memory.theme', label: theme } })
    const less = hypothesis({ kind: 'label-shift', key: `label-shift:memory.theme:${theme}:less`, params: { signal: 'memory.theme', label: theme } })
    expect(toImpression(surfaced(more))?.sentence).toEqual({ template: 'theme-shift.more', theme })
    expect(toImpression(surfaced(less))?.sentence).toEqual({ template: 'theme-shift.less', theme })
  })

  it.each([0, 1, 2, 3, 4])('Given the mood word slot %i, should map to that slot', (slot) => {
    const record = hypothesis({ kind: 'label-shift', key: `label-shift:mood.word:${slot}:less`, params: { signal: 'mood.word', label: String(slot) } })
    expect(toImpression(surfaced(record))?.sentence).toEqual({ template: 'word-shift.less', wordSlot: slot })
  })

  it.each(['5', '-1', '1.5', 'restless', ''])('Given the word label %j, should return null', (label) => {
    const record = hypothesis({ kind: 'label-shift', key: `label-shift:mood.word:${label}:more`, params: { signal: 'mood.word', label } })
    expect(toImpression(surfaced(record))).toBeNull()
  })

  it('Given a label-shift whose direction is neither more nor less, should return null', () => {
    const record = hypothesis({ kind: 'label-shift', key: 'label-shift:memory.theme:work:sideways', params: { signal: 'memory.theme', label: 'work' } })
    expect(toImpression(surfaced(record))).toBeNull()
  })

  it('Given a label-shift on another signal, should return null', () => {
    const record = hypothesis({ kind: 'label-shift', key: 'label-shift:memory.keyword:garden:more', params: { signal: 'memory.keyword', label: 'garden' } })
    expect(toImpression(surfaced(record))).toBeNull()
  })

  it('Given a theme association with the theme present, should read higher as heavier and lower as lighter', () => {
    const higher = themeMoodHypothesis('work')
    const lower = themeMoodHypothesis('work', { key: 'association:label:memory.theme:work:mood.weight:lower' })
    expect(toImpression(surfaced(higher))).toMatchObject({ sentence: { template: 'theme-mood.heavier', theme: 'work' }, group: 'holding' })
    expect(toImpression(surfaced(lower))?.sentence).toEqual({ template: 'theme-mood.lighter', theme: 'work' })
  })

  it('Given an association about the absence of a theme, should return null', () => {
    const without = themeMoodHypothesis('work', { params: { test: 'label:memory.theme:work:mood.weight', focusLabel: 'without' } })
    expect(toImpression(surfaced(without))).toBeNull()
  })

  it('Given an association whose key carries a detail after the direction, should return null', () => {
    const detailed = themeMoodHypothesis('work', { key: 'association:label:memory.theme:work:mood.weight:higher:extra' })
    expect(toImpression(surfaced(detailed))).toBeNull()
  })

  it('Given an association on an unknown theme or another measure, should return null', () => {
    expect(toImpression(surfaced(themeMoodHypothesis('nonsense')))).toBeNull()
    const otherMeasure = themeMoodHypothesis('work', { params: { test: 'label:memory.theme:work:mood.strength', focusLabel: 'with' } })
    expect(toImpression(surfaced(otherMeasure))).toBeNull()
  })

  it('Given an association that is not about themes, should return null', () => {
    const weather = hypothesis({ kind: 'association', key: 'association:temperature.mood:higher', params: { test: 'temperature.mood' } })
    expect(toImpression(surfaced(weather))).toBeNull()
  })

  it('Given evidence ids, should strip the event prefix, drop other kinds and dedupe', () => {
    const record = hypothesis({
      evidence: [
        { id: 'event:a', weight: 1 },
        { id: 'event:a', weight: 1 },
        { id: 'dream:b', weight: 1 },
        { id: 'event:c', weight: 1 },
      ],
    })
    expect(toImpression(surfaced(record))?.evidenceEntryIds).toEqual(['a', 'c'])
  })

  it('Given day evidence, should keep real day keys, ignore malformed ones and dedupe', () => {
    const record = themeMoodHypothesis('work', {
      evidence: [
        { id: 'day:2026-10-01', weight: 1 },
        { id: 'day:2026-10-01', weight: 1 },
        { id: 'day:2026-10-03', weight: 1 },
        { id: 'day:2026-02-30', weight: 1 },
        { id: 'day:not-a-day', weight: 1 },
        { id: 'day:', weight: 1 },
      ],
    })
    const draft = toImpression(surfaced(record))
    expect(draft?.evidenceDays).toEqual(['2026-10-01', '2026-10-03'])
    expect(draft?.evidenceEntryIds).toEqual([])
  })

  it('Given a confirmed record, should carry that state through', () => {
    expect(toImpression({ hypothesis: hypothesis(), state: 'confirmed' })?.state).toBe('confirmed')
  })

  it('Given the wire sentence, should never carry any free text field', () => {
    const impression = toImpression(surfaced(hypothesis()))!
    expect(Object.keys(impression).sort()).toEqual(['evidenceDays', 'evidenceEntryIds', 'group', 'key', 'sentence', 'state'])
  })
})
