import { describe, expect, it } from 'vitest'
import { initialAnswerState, type AnswerState } from './answer-machine'
import { footRowFor } from './foot-row'

const state = (partial: Partial<AnswerState>): AnswerState => ({
  ...initialAnswerState('unverified'),
  ...partial,
})

describe('[footRowFor]', () => {
  it.each(['echoes', 'page'] as const)('Given %s and nothing answered, should offer both answers', (variant) => {
    expect(footRowFor(variant, state({}))).toBe('choices')
  })

  it.each(['echoes', 'page'] as const)('Given %s and an answer just given, should hold its ack', (variant) => {
    expect(footRowFor(variant, state({ answer: 'confirmed', ack: 'confirmed' }))).toBe('ack-confirmed')
    expect(footRowFor(variant, state({ answer: 'rejected', ack: 'rejected' }))).toBe('ack-rejected')
  })

  it('Given Echoes after the ack, should empty the slot', () => {
    expect(footRowFor('echoes', state({ answer: 'confirmed' }))).toBe('empty')
    expect(footRowFor('echoes', state({ answer: 'rejected' }))).toBe('empty')
  })

  it('Given the page after the ack, should settle to the answered row with the given answer', () => {
    expect(footRowFor('page', state({ answer: 'confirmed' }))).toBe('answered-confirmed')
    expect(footRowFor('page', state({ answer: 'rejected' }))).toBe('answered-rejected')
  })

  it('Given a confirmed card reopened on the page, should open straight on the answered row', () => {
    expect(footRowFor('page', initialAnswerState('confirmed'))).toBe('answered-confirmed')
  })
})
