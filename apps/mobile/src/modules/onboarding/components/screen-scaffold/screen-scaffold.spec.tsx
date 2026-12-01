import { describe, expect, it, vi } from 'vitest'
import { createElement, useContext } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes } from '@tides/styleguide'

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    ScrollView: mockPrimitive('ScrollView'),
    Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: {
      View: mockPrimitive('AnimatedView'),
      ScrollView: mockPrimitive('ScrollView'),
    },
    useSharedValue: (initial: number) => ({ value: initial }),
    useAnimatedScrollHandler: (handler: unknown) => handler,
    useAnimatedStyle: (build: () => unknown) => build(),
    interpolate: (value: number, input: readonly number[], output: readonly number[]) =>
      value <= (input[0] ?? 0) ? output[0] : output[output.length - 1],
    Extrapolation: { CLAMP: 'clamp' },
    Easing: { bezier: () => (t: number) => t },
  }
})

vi.mock('@tides/ui', () => ({
  HeadEdgeFalloff: (props: Record<string, unknown>) =>
    createElement('HeadEdgeFalloff', props),
}))

vi.mock('react-native-safe-area-context', () => ({
  SafeAreaView: (props: Record<string, unknown>) =>
    createElement('SafeAreaView', props, (props as { children?: unknown }).children as never),
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}))

const sky = vi.hoisted(() => ({ timeOfDay: 'night' as 'morning' | 'noon' | 'evening' | 'night' }))

vi.mock('../../../../core/app/hooks/use-time-of-day-refresh', () => ({
  useTimeOfDayRefresh: () => sky.timeOfDay,
}))

vi.mock('../onboarding-atmosphere', () => ({
  OnboardingAtmosphere: (props: { children?: unknown }) =>
    createElement('OnboardingAtmosphere', {}, props.children as never),
}))

vi.mock('../wordmark', () => ({
  Wordmark: () => createElement('Wordmark', {}),
}))

vi.mock('../onboarding.theme', () => ({
  useOnbTheme: () => ({
    ink: '#fff',
    inkSecondary: '#eee',
    inkTertiary: '#ccc',
    canvas: '#0f1519',
    canvasGradient: '#2a1f15',
  }),
}))

import { palettes, spacing } from '@tides/styleguide'
import { ThemeProvider } from '@tides/ui/theme'
import { ScreenScaffold } from './screen-scaffold'
import { FooterLayoutContext } from '../footer-layout.context'
import { resolveFooterReserve } from '../../lib/resolve-footer-reserve'

const flatten = (style: unknown): Record<string, unknown> =>
  (Array.isArray(style) ? style : [style])
    .filter(Boolean)
    .reduce<Record<string, unknown>>(
      (merged, layer) => ({ ...merged, ...(layer as Record<string, unknown>) }),
      {},
    )

const centreStyles = () => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ScreenScaffold, {}, createElement('Field', {})),
    )
  })
  const viewStyles = tree!.root
    .findAll((node) => String(node.type) === 'View')
    .map((node) => flatten(node.props.style))

  return {
    block: viewStyles.find((style) => style.marginTop === 'auto') as {
      marginTop?: string
      marginBottom?: string
    },
    box: viewStyles.find((style) => style.paddingBottom !== undefined) as {
      flex?: number
      flexGrow?: number
      justifyContent?: string
      paddingBottom?: number
    },
  }
}

const reserveSplit = (tree: TestRenderer.ReactTestRenderer) => {
  const viewport = flatten(tree.root.findByType('ScrollView' as never).props.style)
    .marginBottom as number
  const clearance = tree.root
    .findAll((node) => String(node.type) === 'View')
    .map((node) => flatten(node.props.style))
    .find((style) => style.paddingBottom !== undefined)!.paddingBottom as number

  return { viewport, clearance, total: viewport + clearance }
}

const renderScaffold = () => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ScreenScaffold, {}, createElement('Field', {})),
    )
  })
  return tree!
}

const MeasuringFooter = () =>
  createElement('Footer', { onLayout: useContext(FooterLayoutContext) })

const renderWithMeasuringFooter = (extraReserve = 0) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(
        ScreenScaffold,
        { footer: createElement(MeasuringFooter, {}), extraReserve },
        createElement('Field', {}),
      ),
    )
  })
  const reserve = () => reserveSplit(tree!).total
  const split = () => reserveSplit(tree!)

  const reportHeight = (height: number) => {
    act(() => {
      tree!.root
        .findByType('Footer' as never)
        .props.onLayout({ nativeEvent: { layout: { height } } })
    })
  }

  return { reserve, split, reportHeight }
}

describe('[ScreenScaffold]', () => {
  it('Given tall content, should let the centre box grow rather than pin it to the leftover viewport', () => {
    const { box } = centreStyles()
    expect(box.flexGrow).toBe(1)
    expect(box.flex).toBeUndefined()
  })

  it('Given content taller than the box, should clamp at the start edge instead of overflowing both', () => {
    const { block, box } = centreStyles()
    expect(box.justifyContent).toBeUndefined()
    expect(block.marginTop).toBe('auto')
    expect(block.marginBottom).toBe('auto')
  })

  it('Given no screen may set the reserve, should measure the footer itself', () => {
    expect(reserveSplit(renderScaffold()).total).toBe(sizes.onboardingFooterReserveFloor)
  })

  it('Given a footer in the slot reports its height, should follow it rather than stay on the floor', () => {
    const { reserve, reportHeight } = renderWithMeasuringFooter()

    expect(reserve()).toBe(sizes.onboardingFooterReserveFloor)

    reportHeight(420)

    expect(reserve()).toBe(resolveFooterReserve(420))
    expect(reserve() - 420 - sizes.onboardingFooterLift).toBe(
      sizes.onboardingFooterClearance,
    )
  })

  it('Given an open keyboard, should let a tap land on the row beneath it rather than be spent dismissing it', () => {
    expect(
      renderScaffold().root.findByType('ScrollView' as never).props
        .keyboardShouldPersistTaps,
    ).toBe('handled')
  })
  it('Given a keyboard cushion, should grow the reserve by exactly it so the field column is never trapped under the lifted footer', () => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(ScreenScaffold, { extraReserve: 90 }, createElement('Field', {})),
      )
    })

    expect(reserveSplit(tree!).total).toBe(sizes.onboardingFooterReserveFloor + 90)
  })

  it('Given a measured footer over an open keyboard, should end the scroll viewport at the footer top edge rather than behind it', () => {
    const measuredFooterHeight = 184
    const keyboardCushion = 288
    const { split, reportHeight } = renderWithMeasuringFooter(keyboardCushion)

    reportHeight(measuredFooterHeight)

    const bandTheSeatedFooterCovers =
      sizes.onboardingFooterKeyboardGap + keyboardCushion + measuredFooterHeight

    expect(split().viewport).toBeGreaterThanOrEqual(bandTheSeatedFooterCovers)
  })

  it('Given the keyboard seats the footer sixteen above the keys, should end the scroll viewport exactly at its top edge and leave no bare band above it', () => {
    const measuredFooterHeight = 184
    const keyboardCushion = 288
    const { split, reportHeight } = renderWithMeasuringFooter(keyboardCushion)

    reportHeight(measuredFooterHeight)

    expect(split().viewport).toBe(
      sizes.onboardingFooterKeyboardGap + keyboardCushion + measuredFooterHeight,
    )
  })

  it('Given the viewport gives up that band, should hand back only the lifted clearance rather than a field of dead canvas', () => {
    const { split, reportHeight } = renderWithMeasuringFooter(288)

    reportHeight(184)

    expect(split().clearance).toBe(sizes.onboardingFooterClearanceLifted)
    expect(split().total).toBe(resolveFooterReserve(184, 288) + 288)
  })

  it('Given a leading affordance, should seat it above the scroll so it cannot scroll away', () => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(
          ScreenScaffold,
          { leading: createElement('Back', {}) },
          createElement('Field', {}),
        ),
      )
    })
    const back = tree!.root.findByType('Back' as never)
    const holder = flatten(back.parent!.props.style)

    expect(holder.position).toBe('absolute')
    expect(holder.top).toBe(47 + spacing[2])
    expect(holder.left).toBe(spacing[6])
    expect(tree!.root.findByType('ScrollView' as never).findAll((node) => String(node.type) === 'Back')).toHaveLength(0)
  })

  it('Given a drag toward the footer, should keep the keyboard rather than let the gesture dismiss it', () => {
    expect(
      renderScaffold().root.findByType('ScrollView' as never).props.keyboardDismissMode,
    ).toBe('none')
  })

  it('Given the keyboard has settled the column onto the footer, should stop splitting the surplus beneath it', () => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(
          ScreenScaffold,
          { contentGravity: 'bottom' },
          createElement('Field', {}),
        ),
      )
    })
    const block = tree!.root
      .findAll((node) => String(node.type) === 'View')
      .map((node) => flatten(node.props.style))
      .find((style) => style.marginTop === 'auto')!

    expect(block.marginTop).toBe('auto')
    expect(block.marginBottom).toBeUndefined()
  })

  it.each([0, 288])(
    'Given top gravity and a keyboard cushion of %d, should start the block right under the heading and sub with no auto margin either side',
    (extraReserve) => {
      let tree: TestRenderer.ReactTestRenderer
      act(() => {
        tree = TestRenderer.create(
          createElement(
            ScreenScaffold,
            { contentGravity: 'top', extraReserve },
            createElement('Field', {}),
          ),
        )
      })
      const hostAncestors = (node: TestRenderer.ReactTestInstance) => {
        const ancestors: TestRenderer.ReactTestInstance[] = []
        for (let current = node.parent; current !== null; current = current.parent) {
          if (typeof current.type === 'string') ancestors.push(current)
        }
        return ancestors
      }
      const [blockNode, boxNode] = hostAncestors(tree!.root.findByType('Field' as never))
      const block = flatten(blockNode!.props.style)
      const box = flatten(boxNode!.props.style)

      expect(block.marginTop).toBeUndefined()
      expect(block.marginBottom).toBeUndefined()
      expect(box.paddingTop).toBeUndefined()
      expect(box.justifyContent).toBeUndefined()
      expect(box.paddingBottom).toBeGreaterThan(0)
    },
  )

  it('Given a resting screen that has not scrolled, should leave the head band invisible', () => {
    const band = flatten(
      renderScaffold().root.findByType('AnimatedView' as never).props.style,
    )

    expect(band.opacity).toBe(0)
  })

  it('Given content reaching the top edge, should hand it a band the width of the chrome row rather than a hard cut', () => {
    const tree = renderScaffold()
    const holder = tree.root.findByType('AnimatedView' as never)
    const band = flatten(holder.props.style)

    expect(holder.findAllByType('HeadEdgeFalloff' as never)).toHaveLength(1)

    expect(band.position).toBe('absolute')
    expect(band.top).toBe(47)
    expect(band.height).toBe(sizes.onboardingHeadFalloff)
    expect(holder.props.pointerEvents).toBe('none')
  })

  it.each(['morning', 'noon', 'evening', 'night'] as const)(
    'Given the %s sky in Dark, should ink the band in that field\'s top rather than the floor the footer sits on',
    (timeOfDay) => {
      sky.timeOfDay = timeOfDay
      const band = renderScaffold().root.findByType('HeadEdgeFalloff' as never)

      expect(band.props.color).toBe(palettes.dark.atmosphere[timeOfDay].a)
      expect(band.props.color).not.toBe(palettes.dark.background.base)
    },
  )

  it('Given the Light scheme, should keep the onboarding canvas gradient whatever the hour', () => {
    sky.timeOfDay = 'night'
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(ThemeProvider, {
          scheme: 'light',
          children: createElement(ScreenScaffold, {}, createElement('Field', {})),
        }),
      )
    })
    const band = tree!.root.findByType('HeadEdgeFalloff' as never)

    expect(band.props.color).toBe('#2a1f15')
  })

  it('Given the band answers the finger rather than a timer, should read the scroll offset on every frame', () => {
    const scroll = renderScaffold().root.findByType('ScrollView' as never)

    expect(scroll.props.scrollEventThrottle).toBe(16)
    expect(scroll.props.onScroll).toBeTypeOf('function')
  })
})
