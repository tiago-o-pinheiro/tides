import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({
  BackHandler: { addEventListener: () => ({ remove: () => {} }) },
  StyleSheet: {
    create: (styles: unknown) => styles,
    absoluteFillObject: {},
  },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: {
    bezier: () => (t: number) => t,
    out: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    linear: (t: number) => t,
    cubic: (t: number) => t,
  },
  default: {
    View: (props: Record<string, unknown>) =>
      createElement('Animated.View', props, (props as { children?: unknown }).children as never),
  },
}))

vi.mock('../../../../../common/hooks/use-surface-transition', () => ({
  useSurfaceTransition: () => ({ mounted: true, surfaceStyle: {} }),
}))

const platform = vi.hoisted(() => ({ carried: true }))

vi.mock('@tides/ui', () => ({
  PlatformFeature: (props: { name: string; children?: unknown }) =>
    props.name === 'astrology' && !platform.carried ? null : (props.children ?? null),
}))

vi.mock('../natal-sky-host', () => ({
  NatalSkyHost: (props: Record<string, unknown>) => createElement('NatalSkyHost', props),
}))

vi.mock('../awareness-review-host', () => ({
  AwarenessReviewHost: (props: Record<string, unknown>) =>
    createElement('AwarenessReviewHost', props),
}))

vi.mock('../receding-shell', () => ({
  RecedingShell: (props: { children?: unknown }) => props.children ?? null,
}))

vi.mock('../../views/You.view', () => ({
  YouView: (props: Record<string, unknown>) => createElement('YouView', props),
}))

import { YouScreenHost } from './you-screen-host'

const render = () => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(
      createElement(YouScreenHost, {
        open: true,
        onClose: () => {},
        onOpenSettings: () => {},
      }),
    )
  })
  if (!tree) throw new Error('YouScreenHost did not render')
  return tree as TestRenderer.ReactTestRenderer
}

describe('[YouScreenHost]', () => {
  it('Given the platform does not carry astrology, should not mount the birth sky at all', () => {
    platform.carried = false

    const tree = render()

    expect(tree.root.findAllByType('NatalSkyHost' as never)).toHaveLength(0)
    platform.carried = true
  })

  it('Given the questions offer left You, should hand the view no way into the questions', () => {
    const props = render().root.findByType('YouView' as never).props

    expect(props.onOpenQuestions).toBeUndefined()
    expect(props.ownsSurface).toBeUndefined()
  })

  it('Given the birth sky is its own surface, should hold it beside You rather than inside it', () => {
    const tree = render()

    expect(tree.root.findByType('NatalSkyHost' as never).props.open).toBe(false)
  })

  it('Given the door is pressed, should stand the birth sky over You and let You recede', () => {
    const tree = render()

    act(() => {
      tree.root.findByType('YouView' as never).props.onOpenNatalSky()
    })

    expect(tree.root.findByType('NatalSkyHost' as never).props.open).toBe(true)
  })

  it('Given the birth sky closes, should hand the surface back to You', () => {
    const tree = render()

    act(() => {
      tree.root.findByType('YouView' as never).props.onOpenNatalSky()
    })
    act(() => {
      tree.root.findByType('NatalSkyHost' as never).props.onClose()
    })

    expect(tree.root.findByType('NatalSkyHost' as never).props.open).toBe(false)
  })

  it('Given the birth sky or the noticed page stands over You, should let You recede', () => {
    const tree = render()

    act(() => {
      tree.root.findByType('YouView' as never).props.onOpenNatalSky()
    })
    expect(tree.root.findByType('NatalSkyHost' as never).props.open).toBe(true)
    act(() => {
      tree.root.findByType('NatalSkyHost' as never).props.onClose()
    })
    act(() => {
      tree.root.findByType('YouView' as never).props.onOpenAwareness()
    })
    expect(tree.root.findByType('AwarenessReviewHost' as never).props.open).toBe(true)
  })

  it('Given the noticed page is its own surface, should hold it closed beside You', () => {
    const tree = render()

    expect(tree.root.findByType('AwarenessReviewHost' as never).props.open).toBe(false)
  })

  it('Given the noticed door is pressed, should stand the page over You', () => {
    const tree = render()

    act(() => {
      tree.root.findByType('YouView' as never).props.onOpenAwareness()
    })

    expect(tree.root.findByType('AwarenessReviewHost' as never).props.open).toBe(true)
  })

  it('Given the noticed page closes, should hand the surface back to You', () => {
    const tree = render()

    act(() => {
      tree.root.findByType('YouView' as never).props.onOpenAwareness()
    })
    act(() => {
      tree.root.findByType('AwarenessReviewHost' as never).props.onClose()
    })

    expect(tree.root.findByType('AwarenessReviewHost' as never).props.open).toBe(false)
  })

  it('Given the platform does not carry astrology, should still mount the noticed page', () => {
    platform.carried = false

    const tree = render()

    expect(tree.root.findAllByType('AwarenessReviewHost' as never)).toHaveLength(1)
    platform.carried = true
  })
})
