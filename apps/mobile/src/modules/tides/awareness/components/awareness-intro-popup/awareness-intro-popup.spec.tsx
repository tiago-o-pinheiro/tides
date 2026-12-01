import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    Text: primitive('Text'),
    View: primitive('View'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})
vi.mock('react-native-reanimated', () => {
  const entering: Record<string, unknown> = {}
  entering.duration = () => entering
  entering.easing = () => entering
  return {
    default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, props.children as never) },
    FadeIn: entering,
    Easing: { bezier: () => (progress: number) => progress },
  }
})
vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ scheme: 'dark' }),
  byScheme: () => () => ({ failedNote: {} }),
}))
vi.mock('../../../../../common/components', () => ({}))
vi.mock('../../../../../common/components/popup-scaffold', () => ({
  PopupSheet: (props: Record<string, unknown>) =>
    createElement(
      'PopupSheet',
      props,
      props.emblem as ReactNode,
      props.foot as ReactNode,
      props.closeAction as ReactNode,
    ),
}))
vi.mock('../../../../language', () => ({ useTranslate: () => (id: string) => id }))
vi.mock('../../../components/tide-line-mark', () => ({
  TideLineMark: (props: Record<string, unknown>) => createElement('TideLineMark', props),
}))

import { sizes } from '@tides/styleguide'
import { AwarenessIntroPopup } from './awareness-intro-popup'

const render = (overrides: Partial<Parameters<typeof AwarenessIntroPopup>[0]> = {}) => {
  const onTurnOn = vi.fn()
  const onSkip = vi.fn()
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(AwarenessIntroPopup, {
        visible: true,
        granting: false,
        failed: false,
        onTurnOn,
        onSkip,
        ...overrides,
      }),
    )
  })
  return { tree, onTurnOn, onSkip }
}

const sheetProps = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findByType('PopupSheet' as never).props as Record<string, unknown>

describe('[AwarenessIntroPopup]', () => {
  it('Given the intro, should carry the mark, the title, and the four lines one blank breath apart', () => {
    const { tree } = render()
    const props = sheetProps(tree)

    expect(props.title).toBe('awareness.consent.title')
    expect(props.body).toBe(
      [
        'awareness.consent.purpose',
        'awareness.consent.reads',
        'awareness.consent.private',
        'awareness.consent.off',
      ].join('\n\n'),
    )
    expect(props.identity).toBeNull()
    expect(tree.root.findByType('TideLineMark' as never).props.size).toBe(sizes.almanac.sheetEmblem)
  })

  it('Given Turn it on, should call onTurnOn and show the loading state while granting', () => {
    const { tree, onTurnOn } = render({ granting: true })
    const button = tree.root.findByType('Button' as never)

    expect(button.props.label).toBe('awareness.consent.accept')
    expect(button.props.accessibilityLabel).toBe('awareness.consent.accept.a11y')
    expect(button.props.loading).toBe(true)
    act(() => button.props.onPress())
    expect(onTurnOn).toHaveBeenCalledTimes(1)
  })

  it('Given Skip, should call onSkip', () => {
    const { tree, onSkip } = render()
    const skip = tree.root.findByType('QuietAction' as never)

    expect(skip.props.label).toBe('awareness.consent.decline')
    act(() => skip.props.onPress())
    expect(onSkip).toHaveBeenCalledTimes(1)
  })

  it.each(['backdrop tap', 'drag', 'Back', 'title tap'])(
    'Given a %s, should be the same Skip',
    (_way) => {
      const { tree, onSkip } = render()

      act(() => (sheetProps(tree).onClose as () => void)())

      expect(onSkip).toHaveBeenCalledTimes(1)
    },
  )

  it('Given a failed grant, should show the gentle failure line and keep the sheet', () => {
    const { tree } = render({ failed: true })

    const texts = tree.root.findAllByType('Text' as never).map((node) => node.props.children)
    expect(texts).toContain('awareness.consent.failed')
  })

  it('Given no failure, should show no failure line', () => {
    const { tree } = render()

    expect(tree.root.findAllByType('Text' as never)).toHaveLength(0)
  })
})
