import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef, type ReactElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { layout, sizes, spacing, typography } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    Pressable: primitive('Pressable'),
    ScrollView: primitive('ScrollView'),
    StyleSheet: { create: (styles: unknown) => styles },
    useWindowDimensions: () => ({ fontScale: 1 }),
  }
})

vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    default: { View: primitive('AnimatedView'), Text: primitive('AnimatedText') },
    Easing: { bezier: () => (value: number) => value },
    useSharedValue: (initial: unknown) => {
      const held = useRef<{ value: unknown } | null>(null)
      if (!held.current) held.current = { value: initial }
      return held.current
    },
    useAnimatedStyle: (factory: () => unknown) => factory(),
    useReducedMotion: () => false,
    withTiming: (value: unknown) => value,
  }
})

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../../common/components', () => ({}))

vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  IconButton: (props: Record<string, unknown>) => createElement('IconButton', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

vi.mock('../../../common/widgets', () => ({
  ChoicePair: (props: Record<string, unknown>) =>
    createElement('ChoicePair', props, props.children as ReactNode),
}))

vi.mock('../../language', () => ({ useTranslate: () => (key: string) => key }))
import { IntroSurface } from './questions-host/questions-flow/intro-surface'
import { QuestionsItemSurface } from './questions-host/questions-flow/questions-item-surface'

const item = {
  id: 'tempo',
  promptKey: 'you.questions.item.tempo.prompt' as const,
  options: [{ id: 'faster', labelKey: 'you.questions.item.tempo.option.faster' as const }],
}

const render = (element: ReactElement): TestRenderer.ReactTestRenderer => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(element)
  })
  return renderer
}

const intro = () =>
  render(
    createElement(IntroSurface, {
      headerRef: { current: null },
      onAccept: () => {},
      onDecline: () => {},
      onLeave: () => {},
    }),
  )

const question = () =>
  render(
    createElement(QuestionsItemSurface, {
      item,
      selectedOptionId: null,
      headerRef: { current: null },
      answerDwellingRef: { current: false },
      onChoose: () => {},
      onPass: () => {},
      onBack: () => {},
    }),
  )

const host = (tree: TestRenderer.ReactTestRenderer, name: string) =>
  tree.root.findAll((node) => node.type === name)

const flatStyle = (style: unknown): Record<string, unknown> =>
  Object.assign({}, ...(Array.isArray(style) ? style.flat(Infinity) : [style]).filter(Boolean))

const sourceFiles = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return /\.tsx?$/.test(entry.name) && !/\.spec\.tsx?$/.test(entry.name) ? [path] : []
  })

describe('[questionnaire presentation guards]', () => {
  it('Given the title dissolves into item one, should keep the same type, top inset, gutter and left axis', () => {
    const first = intro()
    const next = question()
    const firstScroll = flatStyle(host(first, 'ScrollView')[0]!.props.contentContainerStyle)
    const nextScroll = flatStyle(host(next, 'ScrollView')[0]!.props.contentContainerStyle)
    const title = host(first, 'Text').find(
      (node) => node.props.children === 'you.questions.intro.title',
    )!
    const heading = host(next, 'Text').find(
      (node) => node.props.children === item.promptKey,
    )!

    expect(firstScroll.paddingTop).toBe(spacing[13])
    expect(nextScroll.paddingTop).toBe(firstScroll.paddingTop)
    expect(firstScroll.paddingHorizontal).toBe(layout.screenGutter)
    expect(nextScroll.paddingHorizontal).toBe(firstScroll.paddingHorizontal)
    expect(flatStyle(title.props.style)).toMatchObject(typography.title3)
    expect(flatStyle(heading.props.style)).toMatchObject(typography.title3)
    expect(flatStyle(title.props.style).textAlign).toBeUndefined()
    expect(flatStyle(heading.props.style).textAlign).toBeUndefined()
  })

  it('Given a question and a pass at the gutter, should hang answer labels one reserved dot gutter inside', () => {
    const tree = question()
    const scroll = host(tree, 'ScrollView')[0]!
    const group = host(tree, 'View').find(
      (node) => node.props.accessibilityRole === 'radiogroup',
    )!
    const dotGutter = host(tree, 'View').find(
      (node) => flatStyle(node.props.style).width === sizes.questions.optionGutter,
    )!
    const pass = host(tree, 'View').find(
      (node) => flatStyle(node.props.style).alignItems === 'flex-start',
    )!

    expect(flatStyle(scroll.props.contentContainerStyle).paddingHorizontal).toBe(layout.screenGutter)
    expect(flatStyle(group.props.style).marginTop).toBe(spacing[8])
    expect(flatStyle(dotGutter.props.style).width).toBe(sizes.questions.optionGutter)
    expect(flatStyle(pass.props.style).paddingHorizontal).toBeUndefined()
    expect(flatStyle(pass.props.style).marginHorizontal).toBeUndefined()
  })

  it('Given all questionnaire source surfaces, should have no filled pill and only one sage call site', () => {
    const sourceRoot = new URL('.', import.meta.url).pathname
    const sources = sourceFiles(sourceRoot).map((path) => readFileSync(path, 'utf8'))

    expect(sources.some((source) => /variant=["']filled["']/.test(source))).toBe(false)
    expect(sources.flatMap((source) => source.match(/colors\.sage\./g) ?? [])).toHaveLength(1)
  })
})
