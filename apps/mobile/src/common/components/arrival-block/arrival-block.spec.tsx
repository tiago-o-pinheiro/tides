import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, opacity } from '@tides/styleguide'
import { alpha } from '@tides/utils'

vi.stubGlobal('__DEV__', false)

const mocks = vi.hoisted(() => ({ reduceMotion: false, fontScale: 1, platform: 'ios' }))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    StyleSheet: { create: (value: unknown) => value, absoluteFill: {} },
    Platform: {
      get OS() {
        return mocks.platform
      },
    },
    useWindowDimensions: () => ({ width: 393, height: 852, scale: 3, fontScale: mocks.fontScale }),
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  const entering: Record<string, unknown> = {}
  for (const method of ['duration', 'easing', 'delay', 'withInitialValues']) {
    entering[method] = () => entering
  }
  return {
    default: { View: mockPrimitive('AnimatedView'), Text: mockPrimitive('AnimatedText') },
    FadeIn: entering,
    FadeOut: entering,
    Easing: { bezier: () => (progress: number) => progress },
    useAnimatedStyle: () => ({}),
    useSharedValue: (initial: unknown) => ({ value: initial }),
    withTiming: (value: unknown) => value,
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'Light' },
}))
vi.mock('../../../modules/language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion }))
vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
}))

const { ArrivalBlock } = await import('./arrival-block')
const { stylesFor } = await import('./styles')
const styles = stylesFor('dark')

const MAX_LINES = 2

const BODY = 'You may feel a restlessness tonight as you consider what comes next and more'

const render = (
  props: Partial<Parameters<typeof ArrivalBlock>[0]> = {},
): TestRenderer.ReactTestRenderer => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ArrivalBlock, {
        insightId: `insight-${Math.random()}`,
        title: 'a gentle shift',
        body: BODY,
        onPress: () => {},
        ...props,
      }),
    )
  })
  return renderer
}

const hostsWithStyle = (
  renderer: TestRenderer.ReactTestRenderer,
  type: string,
  style: unknown,
) => renderer.root.findAll((node) => String(node.type) === type && node.props.style === style)

const ghostOf = (renderer: TestRenderer.ReactTestRenderer) =>
  renderer.root.find(
    (node) => String(node.type) === 'Text' && node.props.onTextLayout !== undefined,
  )

const measure = (renderer: TestRenderer.ReactTestRenderer, lines: readonly string[]): void => {
  act(() => {
    ghostOf(renderer).props.onTextLayout({
      nativeEvent: { lines: lines.map((text) => ({ text })) },
    })
  })
}

const renderedBodyTexts = (renderer: TestRenderer.ReactTestRenderer) =>
  renderer.root.findAll(
    (node) =>
      String(node.type) === 'Text' &&
      node.props.style === styles.bodyText &&
      node.props.onTextLayout === undefined,
  )

const plainLinesOf = (renderer: TestRenderer.ReactTestRenderer) =>
  renderedBodyTexts(renderer).filter((node) => typeof node.props.children === 'string')

const dissolvingLinesOf = (renderer: TestRenderer.ReactTestRenderer) =>
  renderedBodyTexts(renderer).filter((node) => Array.isArray(node.props.children))

describe('[ArrivalBlock] the measurement gate', () => {
  it('Given measurement has not landed, should render the ghost and nothing else', () => {
    const renderer = render()

    expect(ghostOf(renderer)).toBeTruthy()
    expect(renderedBodyTexts(renderer)).toHaveLength(0)
    expect(hostsWithStyle(renderer, 'View', styles.rule)).toHaveLength(0)

    act(() => renderer.unmount())
  })

  it('Given measurement lands, should render the hairline, the title, the lines and the button', () => {
    const renderer = render()
    measure(renderer, ['one', 'two'])

    expect(hostsWithStyle(renderer, 'View', styles.rule)).toHaveLength(1)
    expect(plainLinesOf(renderer)).toHaveLength(2)
    expect(renderer.root.findAllByType('Button' as unknown as React.ComponentType)).toHaveLength(1)

    act(() => renderer.unmount())
  })

  it('Given the ghost, should measure the untruncated wrap so overflow is visible', () => {
    const renderer = render()

    expect(ghostOf(renderer).props.numberOfLines).toBeUndefined()

    act(() => renderer.unmount())
  })
})

describe('[ArrivalBlock] the last-line falloff', () => {
  const fadedChunksOf = (renderer: TestRenderer.ReactTestRenderer) =>
    dissolvingLinesOf(renderer).flatMap((line) =>
      line.findAll((node) => String(node.type) === 'Text' && node !== line),
    )

  it('Given a body that exactly fills the clamp, should not fade — the sentence ends there', () => {
    const renderer = render()
    measure(renderer, ['one', 'two'])

    expect(plainLinesOf(renderer)).toHaveLength(MAX_LINES)
    expect(dissolvingLinesOf(renderer)).toHaveLength(0)

    act(() => renderer.unmount())
  })

  it('Given a body that genuinely continues, should dissolve the last rendered line', () => {
    const renderer = render()
    measure(renderer, ['one', 'two four five', 'six'])

    expect(plainLinesOf(renderer)).toHaveLength(MAX_LINES - 1)
    expect(dissolvingLinesOf(renderer)).toHaveLength(1)
    const chunks = fadedChunksOf(renderer)
    expect(chunks.length).toBeGreaterThan(1)
    expect(chunks.map((chunk) => chunk.props.children).join('')).toBe('two four five')

    act(() => renderer.unmount())
  })

  it('Given the dissolving line, should start at full body ink and never rise again', () => {
    const renderer = render()
    measure(renderer, ['one', 'two four five', 'six'])

    const alphas = fadedChunksOf(renderer).map(
      (chunk) => Number(/,([\d.]+)\)$/.exec(chunk.props.style.color as string)?.[1]),
    )

    expect(alphas[0]).toBe(opacity.arrival.body)
    expect([...alphas].sort((a, b) => b - a)).toEqual(alphas)
    expect(alphas[alphas.length - 1]).toBeLessThan(opacity.arrival.body)

    act(() => renderer.unmount())
  })

  it('Given a word whose midpoint passes the gone edge, should render it at nothing while keeping its width', () => {
    const renderer = render()
    measure(renderer, ['one', 'a b c d e f g h i j k l', 'six'])

    const alphas = fadedChunksOf(renderer).map((chunk) => chunk.props.style.color as string)

    expect(alphas[alphas.length - 1]).toBe(alpha(colors.text.primary, 0))

    act(() => renderer.unmount())
  })
})

describe('[ArrivalBlock] the button is the only target', () => {
  const buttonOf = (renderer: TestRenderer.ReactTestRenderer) =>
    renderer.root.findByType('Button' as unknown as React.ComponentType)

  it('Given a tappable block, should open the day from the compact button with the trailing open glyph', () => {
    const onPress = vi.fn()
    const renderer = render({ onPress })
    measure(renderer, ['one', 'two'])

    const button = buttonOf(renderer)
    expect(button.props.size).toBe('compact')
    expect(button.props.label).toBe('today.arrival.open')
    expect(button.props.accessibilityHint).toBe('today.insight.card.a11y-hint')
    expect(button.props.onPress).toBe(onPress)
    expect(button.props.trailingGlyph.props.name).toBe('open')

    act(() => renderer.unmount())
  })

  it('Given the composition, should not nest a second pressable target around the button', () => {
    const renderer = render()
    measure(renderer, ['one', 'two'])

    const pressables = renderer.root.findAll((node) => String(node.type) === 'Pressable')
    expect(pressables).toHaveLength(1)
    expect(pressables[0]?.props.onPress).toBeUndefined()
    expect(pressables[0]?.props.accessibilityRole).toBeUndefined()
    expect(pressables[0]?.findAll((node) => String(node.type) === 'Button')).toHaveLength(0)

    act(() => renderer.unmount())
  })

  it('Given no onPress, should render no button', () => {
    const renderer = render({ onPress: undefined })
    measure(renderer, ['one', 'two'])

    expect(renderer.root.findAllByType('Button' as unknown as React.ComponentType)).toHaveLength(0)

    act(() => renderer.unmount())
  })
})

describe('[ArrivalBlock] the body line count', () => {
  it('Given Android at 2.0, should keep one body line', () => {
    mocks.platform = 'android'
    mocks.fontScale = 2
    const renderer = render()
    measure(renderer, ['one two', 'three'])

    expect(plainLinesOf(renderer).length + dissolvingLinesOf(renderer).length).toBe(1)

    act(() => renderer.unmount())
    mocks.platform = 'ios'
    mocks.fontScale = 1
  })

  it('Given iOS at 2.0, should keep two body lines', () => {
    mocks.fontScale = 2
    const renderer = render()
    measure(renderer, ['one', 'two', 'three'])

    expect(plainLinesOf(renderer).length + dissolvingLinesOf(renderer).length).toBe(2)

    act(() => renderer.unmount())
    mocks.fontScale = 1
  })
})

describe('[ArrivalBlock] the text is one a11y node', () => {
  it('Given a truncated body, should still announce the full sentence', () => {
    const renderer = render()
    measure(renderer, ['one', 'two four five', 'six'])

    const group = renderer.root.find((node) => String(node.type) === 'Pressable')
    expect(group.props.accessibilityLabel).toBe(`a gentle shift. ${BODY}`)

    act(() => renderer.unmount())
  })

  it('Given the composed label, should hide every part of the composition from the reader', () => {
    const renderer = render()
    measure(renderer, ['one', 'two'])

    const content = renderer.root.find(
      (node) => String(node.type) === 'View' && node.props.style === styles.content,
    )
    expect(content.props.accessibilityElementsHidden).toBe(true)
    expect(content.props.importantForAccessibility).toBe('no-hide-descendants')

    act(() => renderer.unmount())
  })
})
