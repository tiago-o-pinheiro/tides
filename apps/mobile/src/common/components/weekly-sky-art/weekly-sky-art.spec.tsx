import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const { stub, state, timings } = vi.hoisted(() => ({
  stub:
    (name: string) =>
    (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children),
  state: {
    available: true,
    source: null as { uri: string } | null,
    reduceMotion: false,
    requestedKey: undefined as string | null | undefined,
  },
  timings: [] as Array<{ to: number; duration: number }>,
}))

vi.mock('react-native', () => ({
  View: stub('View'),
  Image: stub('RemoteImage'),
  StyleSheet: {
    create: (s: unknown) => s,
    flatten: (s: unknown) => s,
    absoluteFill: { position: 'absolute' },
    absoluteFillObject: { position: 'absolute' },
  },
}))

vi.mock('react-native-reanimated', () => ({
  default: { View: stub('RemoteLayer') },
  useAnimatedStyle: (fn: () => unknown) => fn(),
  useSharedValue: (initial: number) => {
    const ref = useRef<{ value: number } | null>(null)
    if (!ref.current) ref.current = { value: initial }
    return ref.current
  },
  withTiming: (to: number, config: { duration: number }) => {
    timings.push({ to, duration: config.duration })
    return to
  },
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('expo-linear-gradient', () => ({ LinearGradient: stub('LinearGradient') }))
vi.mock('../../lib/astro-art', () => ({
  get ASTRO_ART() {
    return { available: state.available }
  },
  weeklySkyArtKey: (key: string) => `static:${key}`,
}))
vi.mock('../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => state.reduceMotion }))
vi.mock('../../hooks/use-weekly-sky-image-source', () => ({
  useWeeklySkyImageSource: (key: string | null) => {
    state.requestedKey = key
    return state.source
  },
}))
vi.mock('../astro-art', () => ({ AstroArt: stub('AstroArt') }))

import { opacity } from '@tides/styleguide'
import { ThemeProvider } from '@tides/ui/theme'
import { WeeklySkyArt, type WeeklySkyArtProps } from './weekly-sky-art'

const mount = (props: WeeklySkyArtProps) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, { scheme: 'dark', children: createElement(WeeklySkyArt, props) }),
    )
  })
  return tree
}

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style) ? Object.assign({}, ...style.map(flatten)) : { ...(style as object) }

describe('WeeklySkyArt', () => {
  beforeEach(() => {
    state.available = true
    state.source = null
    state.reduceMotion = false
    state.requestedKey = undefined
    timings.length = 0
  })

  it('Given no remote source, should render only the static week art', () => {
    const root = mount({ weekKey: '2026-11-02', height: 120, radius: 12, topOnly: true }).root

    expect(root.findByType('AstroArt' as never).props).toMatchObject({
      artKey: 'static:2026-11-02',
      height: 120,
      radius: 12,
      topOnly: true,
    })
    expect(root.findAllByType('RemoteImage' as never)).toHaveLength(0)
    expect(root.findByType('View' as never).props.accessibilityElementsHidden).toBe(true)
    expect(root.findByType('View' as never).props.importantForAccessibility).toBe('no-hide-descendants')
  })

  it('Given a remote source, should mount it hidden over the static art and ask for the same week', () => {
    state.source = { uri: 'https://api.test/api/sky-images/2026-11-02' }
    const root = mount({ weekKey: '2026-11-02' }).root
    const remote = root.findByType('RemoteImage' as never)

    expect(state.requestedKey).toBe('2026-11-02')
    expect(remote.props.source).toBe(state.source)
    expect(flatten(root.findByType('RemoteLayer' as never).props.style).opacity).toBe(0)
    expect(flatten(remote.props.style).opacity).toBe(opacity.cellCover.dark)
    expect(root.findAllByType('AstroArt' as never)).toHaveLength(1)
  })

  it('Given the remote image loaded, should fade it in with deceleration over about 400 ms', () => {
    state.source = { uri: 'https://api.test/api/sky-images/2026-11-02' }
    const root = mount({ weekKey: '2026-11-02' }).root

    act(() => root.findByType('RemoteImage' as never).props.onLoad())

    expect(timings).toEqual([{ to: 1, duration: 400 }])
  })

  it('Given reduce motion, should show the remote image at once after load', () => {
    state.source = { uri: 'https://api.test/api/sky-images/2026-11-02' }
    state.reduceMotion = true
    const tree = mount({ weekKey: '2026-11-02' })

    act(() => tree.root.findByType('RemoteImage' as never).props.onLoad())
    act(() => {
      tree.update(
        createElement(ThemeProvider, {
          scheme: 'dark',
          children: createElement(WeeklySkyArt, { weekKey: '2026-11-02' }),
        }),
      )
    })

    expect(timings).toHaveLength(0)
    expect(flatten(tree.root.findByType('RemoteLayer' as never).props.style).opacity).toBe(1)
    expect(flatten(tree.root.findByType('RemoteImage' as never).props.style).opacity).toBe(opacity.cellCover.dark)
  })

  it('Given the remote image fails, should remove it and keep the static art', () => {
    state.source = { uri: 'https://api.test/api/sky-images/2026-11-02' }
    const root = mount({ weekKey: '2026-11-02' }).root

    act(() => root.findByType('RemoteImage' as never).props.onError())

    expect(root.findAllByType('RemoteImage' as never)).toHaveLength(0)
    expect(root.findAllByType('AstroArt' as never)).toHaveLength(1)
  })

  it('Given a null week key, should pick the static art of the current local week and request no remote', () => {
    const root = mount({ weekKey: null }).root

    expect(state.requestedKey).toBeNull()
    expect(root.findByType('AstroArt' as never).props.artKey).toMatch(/^static:\d{4}-\d{2}-\d{2}$/)
  })

  it('Given fade canvas, should draw the gradient above the remote image', () => {
    state.source = { uri: 'https://api.test/api/sky-images/2026-11-02' }
    const root = mount({ weekKey: '2026-11-02', fade: 'canvas' }).root
    const order = root
      .findAll((node) => ['AstroArt', 'RemoteLayer', 'LinearGradient'].includes(node.type as string))
      .map((node) => node.type)

    expect(order).toEqual(['AstroArt', 'RemoteLayer', 'LinearGradient'])
  })

  it('Given the art is not available, should render nothing', () => {
    state.available = false
    expect(mount({ weekKey: '2026-11-02' }).toJSON()).toBeNull()
  })
})
