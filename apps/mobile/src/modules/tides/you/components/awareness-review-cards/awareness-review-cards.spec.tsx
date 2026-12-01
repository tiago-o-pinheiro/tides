import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

vi.mock('react-native', () => ({
  View: (props: Record<string, unknown>) =>
    createElement('View', props, (props as { children?: ReactNode }).children),
}))
vi.mock('react-native-reanimated', () => {
  const chain = (): Record<string, unknown> => {
    const node: Record<string, unknown> = {}
    node.duration = () => node
    node.easing = () => node
    return node
  }
  return {
    default: {
      View: (props: Record<string, unknown>) =>
        createElement('AnimatedView', props, (props as { children?: ReactNode }).children),
    },
    FadeIn: chain(),
    FadeOut: chain(),
    LinearTransition: chain(),
    Easing: { bezier: () => (progress: number) => progress },
  }
})
vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('../../../awareness/components', () => ({
  ImpressionCard: (props: Record<string, unknown>) => createElement('ImpressionCard', props),
  ImpressionPopup: (props: Record<string, unknown>) => createElement('ImpressionPopup', props),
}))

import { ImpressionCard, ImpressionPopup } from '../../../awareness/components'
import { usePopupSubject } from '../../../awareness/hooks/use-popup-subject'
import { groupImpressions } from '../../../awareness/lib/review-groups'
import { AwarenessReviewCards } from './awareness-review-cards'

const impression = (
  key: string,
  group: Models.AwarenessImpression['group'],
  state: Models.AwarenessImpressionState = 'unverified',
): Models.AwarenessImpression => ({
  key,
  sentence: { template: 'shift.heavier' },
  evidence: { count: 5, since: '2026-10-01' },
  state,
  group,
})

const view: Models.AwarenessView = {
  impressions: [
    impression('held', 'holding'),
    impression('shift-a', 'shifting', 'confirmed'),
    impression('shift-b', 'shifting'),
  ],
  setAside: [],
  echoes: null,
  enabled: true,
  consent: 'granted',
  offerable: true,
}

const PopupHarness = () => {
  const { subject, openFor, close } = usePopupSubject()
  return createElement(
    'Harness',
    null,
    createElement(AwarenessReviewCards, { groups: groupImpressions(view.impressions), onOpen: openFor }),
    subject.impression === null
      ? null
      : createElement(ImpressionPopup, {
          impression: subject.impression,
          variant: 'page',
          visible: subject.visible,
          onClose: close,
        }),
  )
}

const mount = (element: ReactElement = createElement(PopupHarness)) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(element)
  })
  return tree as unknown as TestRenderer.ReactTestRenderer
}

const press = (tree: TestRenderer.ReactTestRenderer, index: number): void => {
  const card = tree.root.findAllByType(ImpressionCard as never)[index]
  act(() => {
    card?.props.onOpen(card.props.impression)
  })
}

describe('[AwarenessReviewCards]', () => {
  it('Given a view, should draw one page card per impression, shifting before holding', () => {
    const cards = mount().root.findAllByType(ImpressionCard as never)

    expect(cards.map((card) => card.props.impression.key)).toEqual(['shift-a', 'shift-b', 'held'])
    expect(cards.every((card) => card.props.variant === 'page')).toBe(true)
  })

  it('Given a view with nothing on the page, should draw no cards', () => {
    const tree = mount(
      createElement(AwarenessReviewCards, { groups: groupImpressions([]), onOpen: vi.fn() }),
    )

    expect(tree.root.findAllByType(ImpressionCard as never)).toHaveLength(0)
  })

  it('Given a card pressed, should open the shared popup for exactly that impression', () => {
    const tree = mount()
    expect(tree.root.findAllByType(ImpressionPopup as never)).toHaveLength(0)

    press(tree, 1)

    const popup = tree.root.findByType(ImpressionPopup as never)
    expect(popup.props.impression.key).toBe('shift-b')
    expect(popup.props.variant).toBe('page')
    expect(popup.props.visible).toBe(true)
  })

  it('Given a confirmed card pressed, should still open the popup so the answer can change', () => {
    const tree = mount()

    press(tree, 0)

    expect(tree.root.findByType(ImpressionPopup as never).props.impression.state).toBe('confirmed')
  })
})
