import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { QuestionsExit } from '../../questions.types'

const mocks = vi.hoisted(() => ({
  record: vi.fn(),
}))

vi.mock('../../../../../core/services/outbox', () => ({
  recordQuestionsResponse: mocks.record,
}))

import { QUESTION_RESPONSE_VERSIONS } from '../../../../../core/constants/questions-versions'
import { useRecordResponse } from './use-record-response'

const answers: QuestionsExit['answers'] = [
  { itemId: 'tempo', kind: 'answered', optionId: 'full' },
  { itemId: 'weight', kind: 'passed' },
]

const mountFlow = (open = true) => {
  let latest: ((exit: QuestionsExit) => void) | null = null
  const Probe = ({ open: isOpen }: { open: boolean }) => {
    latest = useRecordResponse({ open: isOpen })
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { open }))
  })
  return {
    exit: (exit: QuestionsExit) => act(() => latest?.(exit)),
    setOpen: (next: boolean) =>
      act(() => renderer.update(createElement(Probe, { open: next }))),
  }
}

beforeEach(() => {
  mocks.record.mockClear()
})

describe('[useRecordResponse]', () => {
  it('Given the keep press, should write once, carrying the answers and both versions', () => {
    const flow = mountFlow()

    flow.exit({ reason: 'kept', answers })

    expect(mocks.record).toHaveBeenCalledTimes(1)
    expect(mocks.record).toHaveBeenCalledWith({
      ...QUESTION_RESPONSE_VERSIONS,
      outcome: 'kept',
      answers,
    })
  })

  it('Given a second keep press before the surface has left, should not write a second row', () => {
    const flow = mountFlow()

    flow.exit({ reason: 'kept', answers })
    flow.exit({ reason: 'kept', answers })

    expect(mocks.record).toHaveBeenCalledTimes(1)
  })

  it('Given the flow is left, should write nothing at all — walking away leaves no record', () => {
    const flow = mountFlow()

    flow.exit({ reason: 'left', answers: [] })

    expect(mocks.record).not.toHaveBeenCalled()
  })

  it('Given a leave that arrives holding a buffer, should still write nothing', () => {
    const flow = mountFlow()

    flow.exit({ reason: 'left', answers })

    expect(mocks.record).not.toHaveBeenCalled()
  })

  it.each(['left', 'discarded', 'backgrounded'] as const)(
    'Given the flow ends as %s, should write nothing at all',
    (reason) => {
      const flow = mountFlow()

      flow.exit({ reason, answers })

      expect(mocks.record).not.toHaveBeenCalled()
    },
  )

  it('Given a keep with an empty buffer, should write nothing — there is no response to keep', () => {
    const flow = mountFlow()

    flow.exit({ reason: 'kept', answers: [] })

    expect(mocks.record).not.toHaveBeenCalled()
  })

  it('Given a refusal and then a keep inside the same closing beat, should write nothing — the first act ends the flow', () => {
    const flow = mountFlow()

    flow.exit({ reason: 'discarded', answers })
    flow.exit({ reason: 'kept', answers })

    expect(mocks.record).not.toHaveBeenCalled()
  })

  it('Given a keep and then a refusal inside the same closing beat, should keep the one row it already wrote', () => {
    const flow = mountFlow()

    flow.exit({ reason: 'kept', answers })
    flow.exit({ reason: 'discarded', answers })

    expect(mocks.record).toHaveBeenCalledTimes(1)
    expect(mocks.record).toHaveBeenCalledWith(
      expect.objectContaining({ outcome: 'kept', answers }),
    )
  })

  it.each(['left', 'discarded', 'backgrounded'] as const)(
    'Given the flow ends as %s and a keep somehow follows, should still write nothing',
    (reason) => {
      const flow = mountFlow()

      flow.exit({ reason, answers })
      flow.exit({ reason: 'kept', answers })

      expect(mocks.record).not.toHaveBeenCalled()
    },
  )

  it('Given a keep with an empty buffer and then a discard, should write nothing — the keep was still the act', () => {
    const flow = mountFlow()

    flow.exit({ reason: 'kept', answers: [] })
    flow.exit({ reason: 'discarded', answers: [] })

    expect(mocks.record).not.toHaveBeenCalled()
  })

  it('Given the flow is opened again after a keep, should be able to write for the new session', () => {
    const flow = mountFlow()
    flow.exit({ reason: 'kept', answers })
    flow.setOpen(false)

    flow.setOpen(true)
    flow.exit({ reason: 'kept', answers })

    expect(mocks.record).toHaveBeenCalledTimes(2)
  })
})
