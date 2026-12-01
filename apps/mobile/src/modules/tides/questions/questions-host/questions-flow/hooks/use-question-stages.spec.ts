import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { Models } from '@tides/models'
import { QUESTION_ITEMS } from '../../../questions.items'
import type { QuestionItemDefinition, QuestionsExit } from '../../../questions.types'
import { useQuestionStages } from './use-question-stages'

const onConsent = vi.fn<(decision: Models.QuestionsConsentDecision) => void>()
const onExit = vi.fn<(exit: QuestionsExit) => void>()

const renderStages = (
  items: readonly QuestionItemDefinition[],
  showIntro = true,
) => {
  let captured: ReturnType<typeof useQuestionStages> | undefined
  const Probe = () => {
    captured = useQuestionStages({ items, showIntro, onConsent, onExit })
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return {
    get current() {
      return captured!
    },
    run: (step: (current: ReturnType<typeof useQuestionStages>) => void) => {
      act(() => {
        step(captured!)
      })
    },
  }
}

const firstOptionOf = (item: QuestionItemDefinition) => item.options[0]!.id

const withoutMovement = QUESTION_ITEMS.filter((item) => item.id !== 'movement')

const itemSets: ReadonlyArray<[string, readonly QuestionItemDefinition[]]> = [
  ['the authored set', QUESTION_ITEMS],
  ['the set with `movement` dropped', withoutMovement],
]

beforeEach(() => {
  onConsent.mockClear()
  onExit.mockClear()
})

describe.each(itemSets)('[useQuestionStages] over %s', (_label, items) => {
  it('Given the act is granted, should open the first authored item', () => {
    const stages = renderStages(items)
    expect(stages.current.stage).toEqual({ kind: 'intro' })

    stages.run((current) => current.actions.accept())

    expect(stages.current.stage).toEqual({ kind: 'item', index: 0 })
  })

  it('Given a user Tides already holds a set for, should open on the first item with no explanation in front of it', () => {
    const stages = renderStages(items, false)

    expect(stages.current.stage).toEqual({ kind: 'item', index: 0 })
  })

  it('Given every item is answered, should reach the closing surface exactly when the array is exhausted', () => {
    const stages = renderStages(items)
    stages.run((current) => current.actions.accept())

    items.forEach((item, index) => {
      expect(stages.current.stage).toEqual({ kind: 'item', index })
      stages.run((current) => current.actions.choose(firstOptionOf(item)))
    })

    expect(stages.current.stage).toEqual({ kind: 'closing' })
  })

  it('Given a kept response, should carry one entry per item in authored order, by identifier', () => {
    const stages = renderStages(items)
    stages.run((current) => current.actions.accept())
    items.forEach((item) => {
      stages.run((current) => current.actions.choose(firstOptionOf(item)))
    })

    stages.run((current) => current.actions.keep())

    expect(onExit).toHaveBeenCalledWith({
      reason: 'kept',
      answers: items.map((item) => ({
        itemId: item.id,
        kind: 'answered',
        optionId: firstOptionOf(item),
      })),
    })
  })

  it('Given every item is passed, should carry an explicit passed marker with no option field', () => {
    const stages = renderStages(items)
    stages.run((current) => current.actions.accept())
    items.forEach(() => {
      stages.run((current) => current.actions.pass())
    })

    stages.run((current) => current.actions.keep())

    const exit = onExit.mock.calls[0]![0]
    expect(exit.answers).toEqual(items.map((item) => ({ itemId: item.id, kind: 'passed' })))
    for (const answer of exit.answers) {
      expect(Object.keys(answer).sort()).toEqual(['itemId', 'kind'])
    }
  })
})

describe('[useQuestionStages] back', () => {
  it('Given the second item, should return to the first with its answer intact and re-choosable', () => {
    const stages = renderStages(QUESTION_ITEMS)
    const first = QUESTION_ITEMS[0]!
    const second = QUESTION_ITEMS[1]!
    stages.run((current) => current.actions.accept())
    stages.run((current) => current.actions.choose(firstOptionOf(first)))

    stages.run((current) => current.actions.back())

    expect(stages.current.stage).toEqual({ kind: 'item', index: 0 })
    expect(stages.current.answers[first.id]).toEqual({
      itemId: first.id,
      kind: 'answered',
      optionId: firstOptionOf(first),
    })

    stages.run((current) => current.actions.choose(first.options[1]!.id))

    expect(stages.current.answers[first.id]).toEqual({
      itemId: first.id,
      kind: 'answered',
      optionId: first.options[1]!.id,
    })
    expect(stages.current.stage).toEqual({ kind: 'item', index: 1 })
    expect(second.id).not.toEqual(first.id)
  })

  it('Given the first item and an explanation behind it, should return there rather than leave', () => {
    const stages = renderStages(QUESTION_ITEMS)
    stages.run((current) => current.actions.accept())

    stages.run((current) => current.actions.back())

    expect(stages.current.stage).toEqual({ kind: 'intro' })
    expect(onExit).not.toHaveBeenCalled()
  })

  it('Given the first item with no explanation behind it, should leave rather than strand the user on a surface that was never shown', () => {
    const stages = renderStages(QUESTION_ITEMS, false)
    const first = QUESTION_ITEMS[0]!
    stages.run((current) => current.actions.choose(firstOptionOf(first)))
    stages.run((current) => current.actions.back())

    stages.run((current) => current.actions.back())

    expect(onExit).toHaveBeenCalledWith({
      reason: 'left',
      answers: [{ itemId: first.id, kind: 'answered', optionId: firstOptionOf(first) }],
    })
  })

  it('Given the explanation with nothing answered, should leave carrying no answers', () => {
    const stages = renderStages(QUESTION_ITEMS)

    stages.run((current) => current.actions.back())

    expect(onExit).toHaveBeenCalledWith({ reason: 'left', answers: [] })
  })

  it('Given the explanation reached back from an answered item, should leave carrying what was answered', () => {
    const stages = renderStages(QUESTION_ITEMS)
    const first = QUESTION_ITEMS[0]!
    stages.run((current) => current.actions.accept())
    stages.run((current) => current.actions.choose(firstOptionOf(first)))
    stages.run((current) => current.actions.back())
    stages.run((current) => current.actions.back())
    expect(stages.current.stage).toEqual({ kind: 'intro' })

    stages.run((current) => current.actions.back())

    expect(onExit).toHaveBeenCalledWith({
      reason: 'left',
      answers: [{ itemId: first.id, kind: 'answered', optionId: firstOptionOf(first) }],
    })
  })

  it('Given the closing surface, should read as `do not keep`', () => {
    const stages = renderStages(QUESTION_ITEMS)
    stages.run((current) => current.actions.accept())
    QUESTION_ITEMS.forEach((item) => {
      stages.run((current) => current.actions.choose(firstOptionOf(item)))
    })

    stages.run((current) => current.actions.back())

    expect(onExit.mock.calls[0]![0].reason).toEqual('discarded')
  })
})

describe('[useQuestionStages] the consent is taken here', () => {
  it('Given the actions, should offer both halves of the decision', () => {
    const stages = renderStages(QUESTION_ITEMS)

    expect(Object.keys(stages.current.actions).sort()).toEqual([
      'accept',
      'back',
      'choose',
      'decline',
      'discard',
      'keep',
      'pass',
    ])
  })

  it('Given the act is granted, should record the grant and open the first item', () => {
    const stages = renderStages(QUESTION_ITEMS)

    stages.run((current) => current.actions.accept())

    expect(onConsent).toHaveBeenCalledExactlyOnceWith('granted')
    expect(stages.current.stage).toEqual({ kind: 'item', index: 0 })
    expect(onExit).not.toHaveBeenCalled()
  })

  it('Given the act is refused, should record the refusal and leave carrying nothing', () => {
    const stages = renderStages(QUESTION_ITEMS)

    stages.run((current) => current.actions.decline())

    expect(onConsent).toHaveBeenCalledExactlyOnceWith('refused')
    expect(onExit).toHaveBeenCalledExactlyOnceWith({ reason: 'left', answers: [] })
  })

  it('Given the explanation is left through the chrome rather than refused, should record no decision — leaving is not refusing', () => {
    const stages = renderStages(QUESTION_ITEMS)

    stages.run((current) => current.actions.back())

    expect(onConsent).not.toHaveBeenCalled()
    expect(onExit).toHaveBeenCalledExactlyOnceWith({ reason: 'left', answers: [] })
  })

  it('Given a returning user who is taken straight to the first item, should record nothing on that opening — the act was made once and is not re-taken', () => {
    renderStages(QUESTION_ITEMS, false)

    expect(onConsent).not.toHaveBeenCalled()
  })
})

describe('[QUESTION_ITEMS]', () => {
  it('Given the authored set, should carry unique item ids and unique option ids within each item', () => {
    const itemIds = QUESTION_ITEMS.map((item) => item.id)
    expect(new Set(itemIds).size).toEqual(itemIds.length)

    for (const item of QUESTION_ITEMS) {
      const optionIds = item.options.map((option) => option.id)
      expect(new Set(optionIds).size).toEqual(optionIds.length)
      expect(optionIds.length).toBeGreaterThan(0)
    }
  })
})
