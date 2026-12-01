import { describe, expect, it, vi } from 'vitest'
import type { Text } from 'react-native'
import { QUESTION_ITEMS } from '../../questions.items'
import type { QuestionsActions } from '../../questions.types'
import { buildSurface } from './build-surface'

const actions: QuestionsActions = {
  accept: vi.fn(),
  decline: vi.fn(),
  choose: vi.fn(),
  pass: vi.fn(),
  back: vi.fn(),
  keep: vi.fn(),
  discard: vi.fn(),
}

const headerRef = { current: null as Text | null }
const answerDwellingRef = { current: false }

const build = (
  stage: Parameters<typeof buildSurface>[0]['stage'],
  answers: Parameters<typeof buildSurface>[0]['answers'] = {},
) =>
  buildSurface({
    stage,
    items: QUESTION_ITEMS,
    answers,
    headerRef,
    answerDwellingRef,
    actions,
  })

describe('[buildSurface] intro', () => {
  it('Given the intro stage, should hand the surface both halves of the decision, one way out and the header focus lands on', () => {
    const surface = build({ kind: 'intro' })

    expect(surface).toEqual({
      kind: 'intro',
      props: {
        headerRef,
        onAccept: actions.accept,
        onDecline: actions.decline,
        onLeave: actions.back,
      },
    })
  })
})

describe('[buildSurface] item', () => {
  it('Given an unanswered item, should carry no selection', () => {
    const surface = build({ kind: 'item', index: 0 })

    expect(surface?.kind).toEqual('item')
    expect(surface).toMatchObject({
      props: {
        item: QUESTION_ITEMS[0],
        selectedOptionId: null,
        headerRef,
        answerDwellingRef,
      },
    })
  })

  it('Given an answered item, should carry the chosen identifier back for re-choosing', () => {
    const item = QUESTION_ITEMS[1]!
    const optionId = item.options[2]!.id

    const surface = build(
      { kind: 'item', index: 1 },
      { [item.id]: { itemId: item.id, kind: 'answered', optionId } },
    )

    expect(surface).toMatchObject({ props: { selectedOptionId: optionId } })
  })

  it('Given a passed item, should carry no selection — a pass is never a chosen option', () => {
    const item = QUESTION_ITEMS[1]!

    const surface = build(
      { kind: 'item', index: 1 },
      { [item.id]: { itemId: item.id, kind: 'passed' } },
    )

    expect(surface).toMatchObject({ props: { selectedOptionId: null } })
  })

  it('Given an index past the end of the array, should build nothing rather than assume a count', () => {
    expect(build({ kind: 'item', index: QUESTION_ITEMS.length })).toBeNull()
  })
})

describe('[buildSurface] closing', () => {
  it('Given the closing stage, should hand the surface two equal outcomes and no way back', () => {
    const surface = build({ kind: 'closing' })

    expect(surface).toEqual({
      kind: 'closing',
      props: { onKeep: actions.keep, onDiscard: actions.discard },
    })
  })
})
