import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const motion = vi.hoisted(() => ({ reduceMotion: false }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
    useWindowDimensions: () => ({ width: 390, height: 844, scale: 3, fontScale: 1 }),
    Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
  }
})

vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  const fadeIn = {
    milliseconds: 0,
    duration: (milliseconds: number) => ({ ...fadeIn, milliseconds }),
    easing() {
      return this
    },
  }
  return {
    default: { View: primitive('AnimatedView') },
    FadeIn: fadeIn,
    Easing: { bezier: () => (progress: number) => progress },
  }
})

vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => motion.reduceMotion,
}))

vi.mock('../../../../language', () => ({ useTranslate: () => (id: string) => id }))

vi.mock('../../../../../common/components/cell-image', () => ({
  CellFrame: (props: Record<string, unknown>) => createElement('CellFrame', props),
}))

vi.mock('@tides/ui', () => ({
  Plate: (props: Record<string, unknown>) =>
    createElement('Plate', props, (props as { children?: ReactNode }).children),
}))

import { radius, sizes } from '@tides/styleguide'
import { ThemeProvider } from '@tides/ui/theme'
import { YouHeaderCard } from './you-header-card'

const CELL = { band: 'dia', word: 'sinpalabra' } as const

type Props = { cell: typeof CELL | null; name: string; isLoading: boolean }

const render = (props: Props, reduceMotion = false) => {
  motion.reduceMotion = reduceMotion
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme: 'dark',
        children: createElement(YouHeaderCard, props),
      }),
    )
  })
  if (!tree) throw new Error('YouHeaderCard did not render')
  return (tree as TestRenderer.ReactTestRenderer).root
}

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? style.reduce<Record<string, unknown>>((merged, entry) => ({ ...merged, ...flatten(entry) }), {})
    : style !== null && typeof style === 'object'
      ? (style as Record<string, unknown>)
      : {}

describe('[YouHeaderCard]', () => {
  it('Given a cell and a name, should draw the picture before the name and the purpose line', () => {
    const root = render({ cell: CELL, name: 'Ana', isLoading: false })
    const order = root
      .findAll((node) => ['CellFrame', 'Text'].includes(String(node.type)))
      .map((node) => (String(node.type) === 'CellFrame' ? 'picture' : String(node.props.children)))

    expect(order).toEqual(['picture', 'Ana', 'you.header.sub'])
  })

  it('Given the picture, should be 148 tall, clip the top corners only and hide from accessibility', () => {
    const root = render({ cell: CELL, name: 'Ana', isLoading: false })
    const frame = root.findByType('CellFrame' as never)

    expect(frame.props.height).toBe(sizes.you.headerImage)
    expect(frame.props.topOnly).toBe(true)
    expect(frame.props.radius).toBe(radius['2xl'])
    expect(root.findByType('AnimatedView' as never).props.accessibilityElementsHidden).toBe(true)
  })

  it('Given no name, should show the fallback title and never an empty one', () => {
    const root = render({ cell: CELL, name: '  ', isLoading: false })
    const title = root.findByProps({ accessibilityRole: 'header' })

    expect(title.props.children).toBe('you.header.fallback')
    expect(title.props.numberOfLines).toBe(2)
    expect(title.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.display)
  })

  it('Given the field loading with nothing cached, should paint the name and line over a placeholder with no picture', () => {
    const root = render({ cell: null, name: 'Ana', isLoading: true })

    expect(root.findAllByType('CellFrame' as never)).toHaveLength(0)
    expect(root.findAllByType('AnimatedView' as never)).toHaveLength(0)
    expect(root.findByProps({ accessibilityRole: 'header' }).props.children).toBe('Ana')
    expect(root.findAllByType('Text' as never).map((node) => node.props.children)).toContain(
      'you.header.sub',
    )
  })

  it('Given a cell that arrives after loading, should fade it in over the gentle duration', () => {
    motion.reduceMotion = false
    let tree: TestRenderer.ReactTestRenderer | null = null
    const element = (props: Props) =>
      createElement(ThemeProvider, {
        scheme: 'dark',
        children: createElement(YouHeaderCard, props),
      })
    act(() => {
      tree = TestRenderer.create(element({ cell: null, name: 'Ana', isLoading: true }))
    })
    act(() => {
      ;(tree as unknown as TestRenderer.ReactTestRenderer).update(
        element({ cell: CELL, name: 'Ana', isLoading: false }),
      )
    })
    const wrapper = (tree as unknown as TestRenderer.ReactTestRenderer).root.findByType(
      'AnimatedView' as never,
    )

    expect(wrapper.props.entering.milliseconds).toBe(220)
  })

  it('Given reduce motion, should show the cell with no fade', () => {
    const root = render({ cell: CELL, name: 'Ana', isLoading: false }, true)

    expect(root.findByType('AnimatedView' as never).props.entering).toBeUndefined()
  })

  it('Given the name, should cap its line height at the display ceiling', () => {
    const root = render({ cell: CELL, name: 'Ana', isLoading: false })
    const title = root.findByProps({ accessibilityRole: 'header' })

    expect(flatten(title.props.style).lineHeight).toBe(34)
  })
})
