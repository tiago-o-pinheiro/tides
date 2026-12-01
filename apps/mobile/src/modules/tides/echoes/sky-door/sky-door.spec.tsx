import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const env = vi.hoisted(() => ({ fontScale: 1, on: true, title: null as string | null, opening: null as string | null, haptic: vi.fn(() => Promise.resolve()) }))
vi.mock('expo-haptics', () => ({ impactAsync: env.haptic, ImpactFeedbackStyle: { Light: 'light' } }))
vi.mock('react-native', () => ({
  View: 'View', Text: 'Text', Pressable: 'Pressable',
  StyleSheet: { create: (value: unknown) => value, absoluteFillObject: {} },
  Platform: { OS: 'ios', select: (choices: Record<string, unknown>) => choices.ios },
  useWindowDimensions: () => ({ fontScale: env.fontScale }),
}))
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (value: number) => value },
  default: { View: (props: { children?: ReactNode }) => createElement('AnimatedView', props, props.children) },
}))
vi.mock('@tides/ui', () => ({
  PlateGroup: (props: { children?: ReactNode; header?: ReactNode }) => createElement('PlateGroup', props, props.header, props.children),
  PlateRow: 'PlateRow',
  RowChevron: 'RowChevron',
  usePlatformFeature: () => env.on,
  usePressWash: () => ({ washStyle: {}, handlePressIn: vi.fn(), handlePressOut: vi.fn() }),
}))
vi.mock('@tides/ui/theme', async () => {
  const { darkColors } = await import('@tides/styleguide')
  return { useTheme: () => ({ scheme: 'dark', colors: darkColors }), byScheme: <T,>(factory: (colors: typeof darkColors) => T) => () => factory(darkColors) }
})
vi.mock('../../../../core/services/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }))
vi.mock('../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../lib/astrology-on', () => ({ astrologyOn: (_user: unknown, carried: boolean) => carried && env.on }))
vi.mock('./hooks/use-cached-horoscope-title', () => ({ useCachedHoroscopeTitle: () => env.title, useCachedHoroscopeOpening: () => env.opening }))
import { SkyDoor } from './sky-door'

const mount = (onOpen = vi.fn()) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => { tree = TestRenderer.create(createElement(SkyDoor, { onOpen })) })
  return { tree, onOpen }
}
const texts = (tree: TestRenderer.ReactTestRenderer) => tree.root.findAllByType('Text' as never)

beforeEach(() => { env.fontScale = 1; env.on = true; env.title = null; env.opening = null; env.haptic.mockClear() })

describe('[SkyDoor]', () => {
  it('Given astrology effective, should render exactly one row and no plain sky row', () => {
    const { tree } = mount()
    expect(tree.root.findAllByType('Pressable' as never)).toHaveLength(1)
    expect(tree.root.findAllByType('PlateRow' as never)).toHaveLength(0)
  })

  it('Given astrology not effective, should render nothing', () => {
    env.on = false
    const { tree } = mount()
    expect(tree.toJSON()).toBeNull()
  })

  it('Given a cold cache, should show the label and the cold sub only', () => {
    const { tree } = mount()
    const content = texts(tree).map((node) => node.children.join(''))
    expect(content).toEqual(['echoes.sky.horoscope', 'echoes.sky.cold'])
    expect(tree.root.findByType('Pressable' as never).props.accessibilityLabel).toBe('echoes.sky.horoscope. echoes.sky.cold')
  })

  it('Given a warm cache with an opening, should not draw the opening but still say it to a screen reader', () => {
    env.title = 'A week'
    env.opening = 'The week opens slowly.'
    const { tree } = mount()
    const content = texts(tree).map((node) => node.children.join(''))
    expect(content).toEqual(['echoes.sky.horoscope', 'A week'])
    expect(tree.root.findByType('Pressable' as never).props.accessibilityLabel).toBe('echoes.sky.horoscope. A week. The week opens slowly.')
  })

  it('Given a warm cache without a body, should show the title only', () => {
    env.title = 'A week'
    const { tree } = mount()
    expect(texts(tree).map((node) => node.children.join(''))).toEqual(['echoes.sky.horoscope', 'A week'])
  })

  it('Given a warm cache, should show the title in Cormorant, clamped to two lines', () => {
    env.title = 'A week of visibility and connection'
    const { tree } = mount()
    const title = texts(tree).find((node) => node.children.join('') === env.title)!
    expect(title.props.numberOfLines).toBe(2)
    expect(title.props.style[0].fontFamily).toMatch(/Cormorant/)
    expect(tree.root.findByType('Pressable' as never).props.accessibilityLabel).toBe(`echoes.sky.horoscope. ${env.title}`)
  })

  it('Given the door, should draw no art band and seat its own divider under the group header', () => {
    const { tree } = mount()
    expect(tree.root.findAllByType('WeeklySkyArt' as never)).toHaveLength(0)
    const divider = tree.root.findAll((node) => node.props.pointerEvents === 'none' && node.props.style?.height === 1)
    expect(divider).toHaveLength(1)
  })

  it('Given a header, should hand it to the group so the title lives inside the box', () => {
    let tree!: TestRenderer.ReactTestRenderer
    act(() => { tree = TestRenderer.create(createElement(SkyDoor, { onOpen: vi.fn(), header: createElement('Header') })) })
    expect(tree.root.findByType('PlateGroup' as never).props.header.type).toBe('Header')
  })

  it('Given the door, should carry the open mark and a DM Sans label in secondary ink', () => {
    const { tree } = mount()
    expect(tree.root.findAllByType('RowChevron' as never)).toHaveLength(1)
    const label = texts(tree)[0]!
    expect(label.props.style[0].fontFamily).toMatch(/DM ?Sans|secondary/i)
  })

  it('Given a press, should fire a light haptic and open the sky with no argument', () => {
    const { tree, onOpen } = mount()
    act(() => tree.root.findByType('Pressable' as never).props.onPress())
    expect(env.haptic).toHaveBeenCalledWith('light')
    expect(onOpen).toHaveBeenCalledWith()
  })

  it('Given every text, should carry a font ceiling', () => {
    env.title = 'x'
    const { tree } = mount()
    expect(texts(tree).every((node) => typeof node.props.maxFontSizeMultiplier === 'number')).toBe(true)
  })
})
