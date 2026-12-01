import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    StyleSheet: { create: <T,>(styles: T) => styles },
  }
})

vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) =>
      createElement('AnimatedView', props, (props as { children?: unknown }).children as never),
  },
}))

vi.mock('@tides/styleguide', () => ({ spacing: { 8: 32 } }))

vi.mock('@tides/ui', () => ({
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

vi.mock('./hooks/use-support-offer-reveal', () => ({
  useSupportOfferReveal: () => ({ entering: undefined, exiting: undefined }),
}))

import { SupportOffer } from './support-offer'

type SupportOfferProps = Parameters<typeof SupportOffer>[0]

const render = (props: Partial<SupportOfferProps> = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(SupportOffer, {
        label: 'today.support.offer',
        accessibilityLabel: 'today.support.offer-a11y',
        onPress: () => {},
        ...props,
      }),
    )
  })
  return renderer.root
}

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style) ? Object.assign({}, ...style.filter(Boolean)) : (style as Record<string, unknown>)

describe('[SupportOffer]', () => {
  it('Given Today, should keep the offer centred under the arrival', () => {
    const root = render().findByType('AnimatedView' as never)
    expect(flatten(root.props.style)).toMatchObject({ alignItems: 'center' })
  })

  it('Given the day page, should sit the offer at the start edge under the slip', () => {
    const root = render({ align: 'start' }).findByType('AnimatedView' as never)
    expect(flatten(root.props.style)).toMatchObject({ alignItems: 'flex-start' })
  })

  it('Given a tap, should open the support resources through the sage quiet action', () => {
    const onPress = vi.fn()
    const action = render({ onPress }).findByType('QuietAction' as never)
    expect(action.props.tone).toBe('sage')
    act(() => {
      ;(action.props.onPress as () => void)()
    })
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})
