import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { type ClaimOutcome } from '../lib/claim-queue'

const mocks = vi.hoisted(() => ({ announcements: [] as string[] }))

vi.mock('react-native', () => ({
  AccessibilityInfo: {
    announceForAccessibility: (message: string) => {
      mocks.announcements.push(message)
    },
  },
}))
vi.mock('../../../language', () => ({ useTranslate: () => (id: string) => id }))

import { useAnswerClaims } from './use-answer-claims'
import { useAnswerState } from './use-answer-state'

const impression = (state: Models.AwarenessImpressionState): Models.AwarenessImpression => ({
  key: 'shift:mood.weight:higher',
  sentence: { template: 'shift.heavier' },
  evidence: { count: 9, since: '2026-10-04' },
  state,
  group: 'shifting',
})

const viewWith = (
  live: Models.AwarenessImpression[],
  setAside: Models.AwarenessImpression[] = [],
): Models.AwarenessView => ({ impressions: live, setAside, echoes: null, enabled: true, consent: 'granted', offerable: true })

const deferred = () => {
  let resolve!: (outcome: ClaimOutcome) => void
  const promise = new Promise<ClaimOutcome>((onResolve) => {
    resolve = onResolve
  })
  return { promise, resolve }
}

const harness = (
  state: Models.AwarenessImpressionState,
  claim: (key: string, verdict: 'confirm' | 'reject' | 'undo') => Promise<ClaimOutcome>,
) => {
  type Machine = {
    state: ReturnType<typeof useAnswerState>['state']
    handlers: ReturnType<typeof useAnswerClaims> & { endAck: () => void }
  }
  let machine: Machine | null = null
  const Probe = () => {
    const held = useAnswerState(state)
    const claims = useAnswerClaims({
      impressionKey: impression(state).key,
      claim,
      state: held.state,
      dispatch: held.dispatch,
    })
    machine = { state: held.state, handlers: { ...claims, endAck: held.endAck } }
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return () => machine!
}

describe('[useAnswerState + useAnswerClaims]', () => {
  beforeEach(() => {
    mocks.announcements = []
  })

  it('Given Sounds like me, should ink and hold the ack at once, before the server answers', () => {
    const pending = deferred()
    const claim = vi.fn(() => pending.promise)
    const read = harness('unverified', claim)

    act(() => read().handlers.answer('confirm'))

    expect(read().state).toMatchObject({ answer: 'confirmed', ack: 'confirmed' })
    expect(claim).toHaveBeenCalledWith('shift:mood.weight:higher', 'confirm')
  })

  it('Given the request fails, should roll back to exactly where it was, with nothing said', async () => {
    const claim = vi.fn(() => Promise.resolve<ClaimOutcome>({ kind: 'failed' }))
    const read = harness('unverified', claim)

    await act(async () => read().handlers.answer('reject'))

    expect(read().state).toEqual({ answer: 'none', ack: null, before: 'none' })
    expect(mocks.announcements).toEqual([])
  })

  it('Given a confirmed card taken back that fails, should return to confirmed', async () => {
    const claim = vi.fn(() => Promise.resolve<ClaimOutcome>({ kind: 'failed' }))
    const read = harness('confirmed', claim)

    await act(async () => read().handlers.takeBack())

    expect(read().state.answer).toBe('confirmed')
  })

  it('Given the server answers in step, should keep the optimistic state and its ack', async () => {
    const claim = vi.fn(() =>
      Promise.resolve<ClaimOutcome>({
        kind: 'applied',
        drained: true,
        view: viewWith([impression('confirmed')]),
      }),
    )
    const read = harness('unverified', claim)

    await act(async () => read().handlers.answer('confirm'))

    expect(read().state).toMatchObject({ answer: 'confirmed', ack: 'confirmed' })
  })

  it('Given the server holds a different answer once the queue is drained, should take the server\'s', async () => {
    const claim = vi.fn(() =>
      Promise.resolve<ClaimOutcome>({
        kind: 'applied',
        drained: true,
        view: viewWith([impression('confirmed')]),
      }),
    )
    const read = harness('confirmed', claim)

    await act(async () => read().handlers.takeBack())

    expect(read().state).toMatchObject({ answer: 'confirmed', ack: null })
  })

  it('Given more claims are still waiting, should not let an early answer overwrite the screen', async () => {
    const claim = vi.fn(() =>
      Promise.resolve<ClaimOutcome>({
        kind: 'applied',
        drained: false,
        view: viewWith([impression('confirmed')]),
      }),
    )
    const read = harness('unverified', claim)

    await act(async () => {
      read().handlers.answer('confirm')
      read().handlers.undo()
    })

    expect(read().state.answer).toBe('none')
  })

  it('Given Undo, should send undo, return to pencil and say so to a screen reader', () => {
    const claim = vi.fn(() => new Promise<ClaimOutcome>(() => {}))
    const read = harness('unverified', claim)

    act(() => read().handlers.answer('confirm'))
    act(() => read().handlers.undo())

    expect(claim).toHaveBeenLastCalledWith('shift:mood.weight:higher', 'undo')
    expect(read().state).toMatchObject({ answer: 'none', ack: null })
    expect(mocks.announcements).toEqual(['awareness.ack.undone'])
  })

  it('Given a confirmed card answered Not really then Undo, should send confirm and show confirmed', () => {
    const claim = vi.fn(() => new Promise<ClaimOutcome>(() => {}))
    const read = harness('confirmed', claim)

    act(() => read().handlers.answer('reject'))
    act(() => read().handlers.undo())

    expect(claim).toHaveBeenLastCalledWith('shift:mood.weight:higher', 'confirm')
    expect(read().state).toMatchObject({ answer: 'confirmed', ack: null })
  })

  it('Given a set-aside card answered Sounds like me then Undo, should send reject and show rejected', () => {
    const claim = vi.fn(() => new Promise<ClaimOutcome>(() => {}))
    const read = harness('set-aside', claim)

    act(() => read().handlers.answer('confirm'))
    act(() => read().handlers.undo())

    expect(claim).toHaveBeenLastCalledWith('shift:mood.weight:higher', 'reject')
    expect(read().state).toMatchObject({ answer: 'rejected', ack: null })
  })

  it('Given the given answer is tapped, should send undo with no ack and no announcement', () => {
    const claim = vi.fn(() => new Promise<ClaimOutcome>(() => {}))
    const read = harness('confirmed', claim)

    act(() => read().handlers.takeBack())

    expect(claim).toHaveBeenCalledWith('shift:mood.weight:higher', 'undo')
    expect(read().state).toMatchObject({ answer: 'none', ack: null })
    expect(mocks.announcements).toEqual([])
  })

  it('Given the hold ends, should drop the ack and keep the answer', () => {
    const claim = vi.fn(() => new Promise<ClaimOutcome>(() => {}))
    const read = harness('unverified', claim)

    act(() => read().handlers.answer('reject'))
    act(() => read().handlers.endAck())

    expect(read().state).toMatchObject({ answer: 'rejected', ack: null })
  })
})
