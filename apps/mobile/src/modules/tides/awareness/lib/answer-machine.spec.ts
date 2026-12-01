import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import {
  answerFromView,
  answerOfState,
  answerReducer,
  initialAnswerState,
  type AnswerState,
} from './answer-machine'

const OPEN: AnswerState = initialAnswerState('unverified')

const impression = (
  key: string,
  state: Models.AwarenessImpressionState,
): Models.AwarenessImpression => ({
  key,
  sentence: { template: 'shift.heavier' },
  evidence: { count: 3, since: '2026-10-01' },
  state,
  group: 'shifting',
})

describe('[answerReducer]', () => {
  it.each([
    ['unverified', 'none'],
    ['confirmed', 'confirmed'],
    ['set-aside', 'rejected'],
  ] as const)('Given an impression that is %s, should open as %s with no ack', (state, answer) => {
    expect(answerOfState(state)).toBe(answer)
    expect(initialAnswerState(state)).toEqual({ answer, ack: null, before: 'none' })
  })

  it('Given Sounds like me, should ink the answer and hold its ack', () => {
    expect(answerReducer(OPEN, { type: 'answer', verdict: 'confirm' })).toEqual({
      answer: 'confirmed',
      ack: 'confirmed',
      before: 'none',
    })
  })

  it('Given Not really, should set the answer aside and hold its ack', () => {
    expect(answerReducer(OPEN, { type: 'answer', verdict: 'reject' })).toEqual({
      answer: 'rejected',
      ack: 'rejected',
      before: 'none',
    })
  })

  it('Given Undo inside the ack, should return the answer to what it was before', () => {
    const confirmed = answerReducer(OPEN, { type: 'answer', verdict: 'confirm' })

    expect(answerReducer(confirmed, { type: 'undo' })).toEqual({
      answer: 'none',
      ack: null,
      before: 'none',
    })
  })

  it('Given a confirmed card changed to Not really and then Undo, should come back confirmed', () => {
    const reopened = initialAnswerState('confirmed')
    const changed = answerReducer(reopened, { type: 'answer', verdict: 'reject' })

    expect(changed.before).toBe('confirmed')
    expect(answerReducer(changed, { type: 'undo' }).answer).toBe('confirmed')
  })

  it('Given the given answer is tapped, should take it back silently with no ack', () => {
    const confirmed = initialAnswerState('confirmed')

    expect(answerReducer(confirmed, { type: 'take-back' })).toEqual({
      answer: 'none',
      ack: null,
      before: 'confirmed',
    })
  })

  it('Given the hold ends, should drop the ack and keep the answer', () => {
    const confirmed = answerReducer(OPEN, { type: 'answer', verdict: 'confirm' })

    expect(answerReducer(confirmed, { type: 'end-ack' })).toEqual({
      answer: 'confirmed',
      ack: null,
      before: 'none',
    })
  })

  it('Given no ack is showing, should leave the same state object when the hold ends', () => {
    expect(answerReducer(OPEN, { type: 'end-ack' })).toBe(OPEN)
  })

  it('Given the server agrees with the optimistic answer, should change nothing', () => {
    const confirmed = answerReducer(OPEN, { type: 'answer', verdict: 'confirm' })

    expect(answerReducer(confirmed, { type: 'settle', answer: 'confirmed' })).toBe(confirmed)
  })

  it('Given the server holds a different answer, should take the server\'s and drop the ack', () => {
    const none = answerReducer(initialAnswerState('confirmed'), { type: 'take-back' })

    expect(answerReducer(none, { type: 'settle', answer: 'confirmed' })).toEqual({
      answer: 'confirmed',
      ack: null,
      before: 'confirmed',
    })
  })

  it('Given a failed request, should restore exactly the state before the tap', () => {
    const before = OPEN
    const optimistic = answerReducer(before, { type: 'answer', verdict: 'reject' })

    expect(answerReducer(optimistic, { type: 'restore', state: before })).toBe(before)
  })
})

describe('[answerFromView]', () => {
  const view = (
    impressions: Models.AwarenessImpression[],
    setAside: Models.AwarenessImpression[] = [],
  ): Models.AwarenessView => ({ impressions, setAside, echoes: null, enabled: true, consent: 'granted', offerable: true })

  it('Given the key is live and unanswered, should read none', () => {
    expect(answerFromView(view([impression('a', 'unverified')]), 'a')).toBe('none')
  })

  it('Given the key is live and confirmed, should read confirmed', () => {
    expect(answerFromView(view([impression('a', 'confirmed')]), 'a')).toBe('confirmed')
  })

  it('Given the key is set aside, should read rejected', () => {
    expect(answerFromView(view([], [impression('a', 'set-aside')]), 'a')).toBe('rejected')
  })

  it('Given the key is nowhere in the view, should read nothing', () => {
    expect(answerFromView(view([impression('b', 'unverified')]), 'a')).toBeNull()
  })
})
