import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, duration, easing, layout, sizes, spacing } from '@tides/styleguide'

vi.mock('@react-native-masked-view/masked-view', () => ({
  default: ({ children }: { children?: unknown }) => children ?? null,
}))

const mocks = vi.hoisted(() => ({
  useHazeClearance: vi.fn(),
  reduceMotion: false,
  inFlightAt: null as number | null,
  timings: [] as { to: number; duration: number; easing: unknown }[],
}))

vi.mock('../../../../common/components', () => ({
  useHazeClearance: mocks.useHazeClearance,
}))

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'Light' },
}))

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    StyleSheet: { create: (value: unknown) => value },
  }
})

vi.mock('react-native-reanimated', async () => {
  const { useRef } = await vi.importActual<typeof import('react')>('react')
  return {
    default: {
      View: (props: Record<string, unknown>) =>
        createElement('View', props, (props as { children?: unknown }).children as never),
    },
    Easing: { bezier: () => (progress: number) => progress },
    useSharedValue: (initial: number) => {
      const ref = useRef<{ value: number } | null>(null)
      if (ref.current === null) ref.current = { value: initial }
      return ref.current
    },
    withTiming: (to: number, config: { duration: number; easing: unknown }) => {
      mocks.timings.push({ to, duration: config.duration, easing: config.easing })
      return mocks.inFlightAt ?? to
    },
  }
})

vi.mock('../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}))

vi.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: Record<string, unknown>) =>
    createElement('LinearGradient', props),
}))

vi.mock('react-native-svg', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props)
  return {
    default: primitive('Svg'),
    Circle: primitive('Circle'),
    Defs: primitive('Defs'),
    Line: primitive('Line'),
    Mask: primitive('Mask'),
    Path: primitive('Path'),
    Polygon: primitive('Polygon'),
    Rect: primitive('Rect'),
  }
})

import { FooterLayoutProvider } from '../footer-layout.context'
import { footerSlot, PairedFooter } from './paired-footer'

const isRide = (value: unknown): value is { value: number } =>
  typeof value === 'object' && value !== null && 'value' in value

const styleOf = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.filter(Boolean).map(styleOf))
    : Object.fromEntries(
        Object.entries((style ?? {}) as Record<string, unknown>).map(([key, value]) => [
          key,
          isRide(value) ? value.value : value,
        ]),
      )

const rideHarness = (keyboardMs?: number) => {
  const footer = (keyboardCushion: number) =>
    createElement(PairedFooter, {
      keyboardCushion,
      ...(keyboardMs === undefined ? {} : { keyboardMs }),
      children: createElement('Pill', {}),
    })
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(footer(0))
  })
  const parts = () => {
    const views = renderer.root.findAllByType('View' as never)
    const root = views.find((view) => view.props.onLayout !== undefined)!
    const apron = views.find((view) => view.props.pointerEvents === 'none' && view !== root)!
    return { rootStyle: root.props.style, root, apronStyle: apron.props.style }
  }
  return {
    parts,
    keyboard: (keyboardCushion: number) => act(() => renderer.update(footer(keyboardCushion))),
  }
}

const render = (keyboardCushion?: number, onFooterLayout?: () => void) => {
  const cushion = keyboardCushion === undefined ? {} : { keyboardCushion }
  const footer = createElement(PairedFooter, {
    ...cushion,
    children: createElement('Pill', {}),
  })
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      onFooterLayout === undefined
        ? footer
        : createElement(FooterLayoutProvider, { value: onFooterLayout }, footer),
    )
  })
  const views = renderer!.root.findAllByType('View' as never)
  const root = views.find((view) => view.props.onLayout !== undefined)!
  const apron = views.find(
    (view) => view.props.pointerEvents === 'none' && view !== root,
  )!
  const ground = views.filter((view) => view.props.pointerEvents === 'none')[1]!
  const inner = views.find(
    (view) => view.props.pointerEvents === undefined && view !== root,
  )!
  const gradient = renderer!.root.findByType('LinearGradient' as never)
  return {
    apron: styleOf(apron.props.style),
    apronProps: apron.props,
    root: styleOf(root.props.style),
    rootProps: root.props,
    ground: styleOf(ground.props.style),
    inner: styleOf(inner.props.style),
    gradient: styleOf(gradient.props.style),
    gradientProps: gradient.props,
  }
}

beforeEach(() => {
  mocks.reduceMotion = false
  mocks.inFlightAt = null
  mocks.timings = []
})

describe('[PairedFooter]', () => {
  it('Given the evening atmosphere, should terminate on the canvas so a footer ground is invisible', () => {
    expect(colors.atmosphere.evening.b).toBe(colors.background.base)
  })

  it('Given no mode, should ground the pills in the dark canvas so the scrolling body cannot read through them', () => {
    expect(render().ground.backgroundColor).toBe(colors.background.base)
  })

  it('Given the live strip below the pills, should apron it in the canvas at exactly the footer lift', () => {
    const { apron, apronProps } = render()

    expect(apron.height).toBe(sizes.onboardingFooterLift + 34)
    expect(apron.backgroundColor).toBe(colors.background.base)
    expect(apronProps.pointerEvents).toBe('none')
  })

  it('Given a keyboard cushion, should raise the ground and the apron together so the two cannot drift', () => {
    const { apron, root } = render(90)

    expect(root.bottom).toBe(sizes.onboardingFooterKeyboardGap + 90 + 34)
    expect(apron.height).toBe(sizes.onboardingFooterKeyboardGap + 90 + 34)
  })

  it('Given a keyboard cushion, should seat the footer sixteen above the keys rather than a resting lift above them', () => {
    const { root } = render(90)

    expect(root.bottom).toBe(16 + 90 + 34)
    expect(root.bottom).not.toBe(sizes.onboardingFooterLift + 90 + 34)
  })

  it('Given no keyboard, should rest the footer exactly where it rested before the keyboard path changed', () => {
    expect(render().root.bottom).toBe(28 + 34)
    expect(render(0).root.bottom).toBe(28 + 34)
  })

  it('Given the pills follow the screen gutter, should inset them by exactly the gutter a form column uses', () => {
    expect(render().inner).toEqual({
      paddingHorizontal: layout.screenGutter,
      flexDirection: 'column',
      alignItems: 'stretch',
      gap: spacing[3],
    })
  })

  it('Given the scaffold now measures the reserve rather than being told it, should report its own height upward', () => {
    const onFooterLayout = vi.fn()
    const event = { nativeEvent: { layout: { height: 180 } } }

    const { rootProps } = render(undefined, onFooterLayout)
    act(() => {
      rootProps.onLayout(event)
    })

    expect(onFooterLayout).toHaveBeenCalledWith(event)
  })

  it('Given the footer is measured, should place the haze above the button stack and not the falloff band', () => {
    const { rootProps } = render(90)
    act(() => {
      rootProps.onLayout({ nativeEvent: { layout: { height: 180 } } })
    })

    expect(mocks.useHazeClearance).toHaveBeenLastCalledWith(
      sizes.onboardingFooterKeyboardGap + 90 + 34 + 180 - sizes.onboardingFooterFalloff,
    )
  })

  it('Given no scaffold above it, should still render rather than fault on a missing reporter', () => {
    expect(render().rootProps.onLayout).toBeTypeOf('function')
  })

  it('Given the opaque ground may hide no line the reserve does not already clear, should start it below the falloff band and never paint the root itself', () => {
    const { apron, ground, root } = render()

    expect(root.backgroundColor).toBeUndefined()
    expect(root.paddingTop).toBe(sizes.onboardingFooterFalloff)
    expect(ground.top).toBe(sizes.onboardingFooterFalloff)
    expect(ground.bottom).toBe(0)
    expect(apron.paddingTop).toBeUndefined()
    expect(apron.bottom).toBe(0)
  })

  it('Given content sliding under the footer, should dissolve it over a band the reserve then measures, never guillotine it', () => {
    const { gradient, gradientProps } = render()

    expect(gradientProps.colors).toEqual([
      'rgba(15,21,25,0)',
      colors.background.base,
    ])
    expect(gradientProps.pointerEvents).toBe('none')
    expect(gradient.height).toBe(sizes.onboardingFooterFalloff)
    expect(gradient.top).toBe(0)
  })

  it('Given a chrome word sits where a pill would, should hold the pill\'s height so the footer cannot tighten around it', () => {
    expect(footerSlot).toEqual({
      minHeight: sizes.button.height.standard,
      alignItems: 'center',
      justifyContent: 'center',
    })
  })

  it('Given the keyboard rises, should glide the footer and its apron together to the lifted seat over the keyboard\'s own duration on silk', () => {
    const footer = rideHarness(250)
    mocks.timings = []

    footer.keyboard(90)

    const seat = sizes.onboardingFooterKeyboardGap + 90 + 34
    expect(mocks.timings).toEqual([{ to: seat, duration: 250, easing: easing.silk }])
    expect(styleOf(footer.parts().rootStyle).bottom).toBe(seat)
    expect(styleOf(footer.parts().apronStyle).height).toBe(seat)
  })

  it('Given the keyboard falls, should glide back to its resting seat, unchanged', () => {
    const footer = rideHarness(250)
    footer.keyboard(90)
    mocks.timings = []

    footer.keyboard(0)

    expect(mocks.timings).toEqual([{ to: 28 + 34, duration: 250, easing: easing.silk }])
  })

  it('Given a screen that hands over no keyboard duration, should glide over 260', () => {
    const footer = rideHarness()
    mocks.timings = []

    footer.keyboard(90)

    expect(mocks.timings.at(-1)?.duration).toBe(duration.slow)
    expect(duration.slow).toBe(260)
  })

  it('Given the ride still in flight, should place the footer and apron on the ride while the haze already reads the settled seat', () => {
    const footer = rideHarness(250)
    act(() => {
      footer.parts().root.props.onLayout({ nativeEvent: { layout: { height: 180 } } })
    })
    mocks.inFlightAt = 28 + 34

    footer.keyboard(90)

    expect(styleOf(footer.parts().rootStyle).bottom).toBe(28 + 34)
    expect(styleOf(footer.parts().apronStyle).height).toBe(28 + 34)
    expect(mocks.useHazeClearance).toHaveBeenLastCalledWith(
      sizes.onboardingFooterKeyboardGap + 90 + 34 + 180 - sizes.onboardingFooterFalloff,
    )
  })

  it('Given reduced motion, should seat the footer at once with no glide', () => {
    mocks.reduceMotion = true
    const footer = rideHarness(250)

    footer.keyboard(90)

    expect(mocks.timings).toEqual([])
    expect(styleOf(footer.parts().rootStyle).bottom).toBe(16 + 90 + 34)
  })

  it('Given the band spans the screen, should not be inset by the gutter the pills carry', () => {
    const { gradient, inner } = render()

    expect(gradient.left).toBe(0)
    expect(gradient.right).toBe(0)
    expect(inner.paddingHorizontal).toBe(layout.screenGutter)
  })
})
