import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const motion = vi.hoisted(() => ({ reduced: false }))

vi.mock('react-native', () => ({
  View: (props: Record<string, unknown>) => createElement('View', props, (props as { children?: ReactNode }).children),
  StyleSheet: { create: (styles: unknown) => styles },
}))
vi.mock('react-native-reanimated', () => {
  const chain = { duration: () => chain, easing: () => chain, tag: 'FadeOut' }
  return {
    default: {
      View: (props: Record<string, unknown>) =>
        createElement('AnimatedView', props, (props as { children?: ReactNode }).children),
    },
    FadeOut: chain,
    Easing: { bezier: () => (t: number) => t },
    cancelAnimation: vi.fn(),
    useAnimatedStyle: (factory: () => unknown) => factory(),
    useSharedValue: (initial: number) => {
      const ref = useRef<{ value: unknown } | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    withRepeat: vi.fn((animation: unknown) => animation),
    withSequence: vi.fn((...steps: unknown[]) => steps),
    withTiming: vi.fn((toValue: number) => toValue),
  }
})
vi.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: Record<string, unknown>) => createElement('LinearGradient', props),
}))
vi.mock('../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => motion.reduced }))

import { withRepeat } from 'react-native-reanimated'
import { palettes, sizes } from '@tides/styleguide'
import { Skeleton, SkeletonBlock, SkeletonLine, SkeletonText } from './skeleton'

const render = (node: ReactNode) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(node as never)
  })
  return tree.root
}

const flat = (style: unknown) => Object.assign({}, ...[style].flat(Infinity).filter(Boolean))

describe('[Skeleton]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    motion.reduced = false
  })

  it('Given a group, should breathe its opacity once for everything inside', () => {
    render(createElement(Skeleton, null, createElement(SkeletonLine, { lineHeight: 30, width: '50%' })))

    expect(withRepeat).toHaveBeenCalledTimes(1)
  })

  it('Given Reduce Motion, should hold still and leave at once', () => {
    motion.reduced = true
    const group = render(createElement(Skeleton, null, createElement(SkeletonLine, { lineHeight: 30, width: '50%' })))

    expect(withRepeat).not.toHaveBeenCalled()
    expect(group.findByType('AnimatedView' as never).props.exiting).toBeUndefined()
  })

  it('Given breathing is off, should not loop', () => {
    render(createElement(Skeleton, { breathing: false, children: createElement(SkeletonLine, { lineHeight: 30, width: '50%' }) }))

    expect(withRepeat).not.toHaveBeenCalled()
  })

  it('Given motion is allowed, should fade out over a leaving animation', () => {
    const group = render(createElement(Skeleton, null, null))

    expect(group.findByType('AnimatedView' as never).props.exiting).toMatchObject({ tag: 'FadeOut' })
  })

  it('Given a label, should be one busy progressbar with its children hidden from it', () => {
    const props = render(createElement(Skeleton, { accessibilityLabel: 'Cargando este día', children: null })).findByType(
      'AnimatedView' as never,
    ).props

    expect(props).toMatchObject({
      accessible: true,
      accessibilityRole: 'progressbar',
      accessibilityLabel: 'Cargando este día',
      accessibilityState: { busy: true },
    })
  })

  it('Given no label, should hide itself from screen readers', () => {
    const props = render(createElement(Skeleton, null, null)).findByType('AnimatedView' as never).props

    expect(props.accessibilityElementsHidden).toBe(true)
    expect(props.importantForAccessibility).toBe('no-hide-descendants')
    expect(props.accessible).toBeUndefined()
  })
})

describe('[SkeletonLine]', () => {
  it('Given a line height, should centre one bar of the bar share of it in a slot as tall as the line', () => {
    const views = render(createElement(SkeletonLine, { lineHeight: 30, width: '70%' })).findAllByType('View' as never)
    const [slot, bar] = views.map((view) => flat(view.props.style))

    expect(slot).toMatchObject({ height: 30, justifyContent: 'center', alignItems: 'flex-start' })
    expect(bar).toMatchObject({
      height: Math.round(30 * sizes.skeleton.barShare),
      width: '70%',
      backgroundColor: palettes.dark.ink.rule,
    })
  })
})

describe('[SkeletonText]', () => {
  const widths = (lines: number) =>
    render(createElement(SkeletonText, { lines, lineHeight: 30 }))
      .findAllByType('View' as never)
      .filter((_, index) => index % 2 === 1)
      .map((view) => flat(view.props.style).width)

  it('Given four lines, should cycle the prose widths and end on the shorter last line', () => {
    expect(widths(4)).toEqual(['100%', '94%', '98%', sizes.skeleton.lastLineWidth])
  })

  it('Given one line, should use the last-line width', () => {
    expect(widths(1)).toEqual([sizes.skeleton.lastLineWidth])
  })
})

describe('[SkeletonBlock]', () => {
  it('Given no fade, should be a full-width block of the height', () => {
    const block = render(createElement(SkeletonBlock, { height: 200 })).findByType('View' as never)

    expect(flat(block.props.style)).toMatchObject({ width: '100%', height: 200, backgroundColor: palettes.dark.surface.card })
  })

  it('Given a fade share, should let its own alpha fall to nothing over that share of the height', () => {
    const root = render(createElement(SkeletonBlock, { height: 200, fadeShare: 0.5 }))
    const fade = root.findByType('LinearGradient' as never).props

    expect(fade.style.height).toBe(100)
    expect(fade.colors[0]).toBe(palettes.dark.surface.card)
    expect(fade.colors[1]).toMatch(/,0\)$|, 0\)$/)
  })
})
