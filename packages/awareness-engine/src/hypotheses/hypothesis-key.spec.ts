import { describe, expect, it } from 'vitest'
import { associationObservation, labelShiftObservation, shiftObservation } from './fixtures'
import { hypothesisKeyOf, hypothesisKindOf, hypothesisSubjectOf } from './hypothesis-key'

describe('[hypothesisKeyOf]', () => {
  it('Given a shift observation, should build a key without the period', () => {
    const observation = shiftObservation()
    expect(hypothesisSubjectOf(observation)).toBe('shift:mood.weight')
    expect(hypothesisKeyOf(observation)).toBe('shift:mood.weight:higher')
    expect(hypothesisKindOf(observation)).toBe('shift')
  })

  it('Given a label shift, should include the label in the subject', () => {
    const observation = labelShiftObservation({ label: 'work', direction: 'less' })
    expect(hypothesisSubjectOf(observation)).toBe('label-shift:note.tag:work')
    expect(hypothesisKeyOf(observation)).toBe('label-shift:note.tag:work:less')
  })

  it('Given an association with detail, should append the detail to the key', () => {
    const observation = associationObservation({ detail: 'full' })
    expect(hypothesisSubjectOf(observation)).toBe('association:temperature.mood')
    expect(hypothesisKeyOf(observation)).toBe('association:temperature.mood:higher:full')
    expect(hypothesisKeyOf(associationObservation())).toBe('association:temperature.mood:higher')
  })
})
