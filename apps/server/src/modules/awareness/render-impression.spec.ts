import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { renderObservation } from './render-impression'

const impression = (
  sentence: Models.AwarenessSentence,
  evidence: Models.AwarenessImpression['evidence'],
): Models.AwarenessImpression => ({ key: 'k', sentence, evidence, state: 'unverified', group: 'shifting' })

describe('[renderObservation]', () => {
  it('Given a theme shift, should fill the theme word and the evidence as the app shows them', () => {
    const rendered = renderObservation(
      impression({ template: 'theme-shift.more', theme: 'conflict' }, { count: 6, since: '2026-08-01' }),
      'en',
      '2026-10-21',
    )
    expect(rendered.sentence).toBe('Lately, more of your days seem to have touched on conflict.')
    expect(rendered.evidence).toBe('from 6 check-ins, across 2 moons')
  })

  it('Given a word shift, should name the mood word in the locale', () => {
    const rendered = renderObservation(
      impression({ template: 'word-shift.less', wordSlot: 4 }, { count: 1, since: '2026-10-20' }),
      'es',
      '2026-10-21',
    )
    expect(rendered.sentence).toContain('triste')
    expect(rendered.evidence).toBe('en una sola entrada')
  })

  it('Given an unreadable day key, should render the sentence with no evidence line', () => {
    const rendered = renderObservation(
      impression({ template: 'shift.heavier' }, { count: 3, since: 'nope' }),
      'pt-br',
      '2026-10-21',
    )
    expect(rendered.sentence.length).toBeGreaterThan(0)
    expect(rendered.evidence).toBe('')
  })
})
