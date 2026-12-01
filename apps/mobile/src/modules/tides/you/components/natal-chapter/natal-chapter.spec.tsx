import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const windowScale = vi.hoisted(() => ({ fontScale: 1 }))
const reduceMotion = vi.hoisted(() => ({ value: false }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
    Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
    useWindowDimensions: () => ({ fontScale: windowScale.fontScale }),
  }
})

vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) =>
      createElement('AnimatedView', props, (props as { children?: ReactNode }).children),
  },
  LinearTransition: { duration: () => ({ easing: () => 'linear-transition' }) },
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../../../../language', () => ({ useTranslate: () => (id: string) => id }))

vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => reduceMotion.value,
}))

vi.mock('@tides/ui', () => ({
  Glyph: (props: Record<string, unknown>) => createElement('Glyph', props),
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
  Plate: (props: Record<string, unknown>) =>
    createElement('Plate', props, (props as { children?: ReactNode }).children),
  QuietAction: (props: Record<string, unknown>) =>
    createElement('QuietAction', { ...props, trailing: undefined }, props.trailing as ReactNode),
}))

import { sizes } from '@tides/styleguide'
import { ThemeProvider } from '@tides/ui/theme'
import { NatalChapter } from './natal-chapter'

const render = (eyebrow = 'Your Moon', lineCount = 5) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme: 'dark',
        children: createElement(NatalChapter, {
          eyebrow,
          signGlyph: 'capricorn',
          title: 'the moon in Capricorn',
          body: 'A long body.',
        }),
      }),
    )
  })
  if (!tree) throw new Error('NatalChapter did not render')
  const rendered = tree as TestRenderer.ReactTestRenderer
  const lines = Array.from({ length: lineCount }, () => ({}))
  act(() => measure(rendered).props.onTextLayout({ nativeEvent: { lines } }))
  return rendered
}

const action = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findByType('QuietAction' as never)

const body = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root
    .findAllByType('Text' as never)
    .find((text) => text.props.children === 'A long body.' && text.props.testID === undefined)

const measure = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findByProps({ testID: 'natal-chapter-measure' })

describe('[NatalChapter]', () => {
  beforeEach(() => {
    windowScale.fontScale = 1
    reduceMotion.value = false
  })

  it('Given the moon chapter, should show the sign glyph in its tile and never a moon glyph', () => {
    const glyphs = render().root.findAllByType('Glyph' as never)

    expect(glyphs.map((glyph) => glyph.props.name)).toEqual(['capricorn'])
  })

  it('Given a chapter, should show its eyebrow, title and a body clamped to the chapter lines', () => {
    const tree = render('Your rising sign')
    const texts = tree.root
      .findAllByType('Text' as never)
      .filter((text) => text.props.testID === undefined)
      .map((text) => text.props.children)

    expect(texts).toEqual([
      'Your rising sign',
      'the moon in Capricorn',
      'A long body.',
    ])
    expect(body(tree)?.props.numberOfLines).toBe(sizes.astro.chapterLines)
    expect(action(tree).props.label).toBe('you.natal.chapter.open')
  })

  it('Given a body that fits in the chapter lines, should offer no keep-reading action', () => {
    const tree = render('Your Sun', sizes.astro.chapterLines)

    expect(tree.root.findAllByType('QuietAction' as never)).toHaveLength(0)
  })

  it('Given a body longer than the chapter lines, should offer the keep-reading action', () => {
    const tree = render('Your Sun', sizes.astro.chapterLines + 1)

    expect(tree.root.findAllByType('QuietAction' as never)).toHaveLength(1)
  })

  it('Given the keep-reading action is pressed, should expand the body in place and offer to collapse', () => {
    const tree = render()

    act(() => action(tree).props.onPress())

    expect(body(tree)?.props.numberOfLines).toBeUndefined()
    expect(action(tree).props.label).toBe('you.natal.chapter.close')
  })

  it('Given an expanded chapter, should clamp the body again when collapsed', () => {
    const tree = render()

    act(() => action(tree).props.onPress())
    act(() => action(tree).props.onPress())

    expect(body(tree)?.props.numberOfLines).toBe(sizes.astro.chapterLines)
    expect(action(tree).props.label).toBe('you.natal.chapter.open')
  })

  it('Given reduce motion, should expand without a layout transition', () => {
    reduceMotion.value = true
    const tree = render()

    act(() => action(tree).props.onPress())

    expect(body(tree)?.props.numberOfLines).toBeUndefined()
    expect(tree.root.findByType('AnimatedView' as never).props.layout).toBeUndefined()
  })

  it('Given motion is allowed, should ease the card height with a gentle layout transition', () => {
    const tree = render()

    expect(tree.root.findByType('AnimatedView' as never).props.layout).toBe('linear-transition')
  })

  it('Given a chapter before it is measured, should clamp the body and offer no action', () => {
    let tree: TestRenderer.ReactTestRenderer | null = null
    act(() => {
      tree = TestRenderer.create(
        createElement(ThemeProvider, {
          scheme: 'dark',
          children: createElement(NatalChapter, {
            eyebrow: 'Your Sun',
            signGlyph: 'leo',
            title: 'Leo',
            body: 'A long body.',
          }),
        }),
      )
    })
    const rendered = tree as unknown as TestRenderer.ReactTestRenderer

    expect(body(rendered)?.props.numberOfLines).toBe(sizes.astro.chapterLines)
    expect(rendered.root.findAllByType('QuietAction' as never)).toHaveLength(0)
  })

  it('Given the hidden twin, should measure unclamped, off layout and out of accessibility', () => {
    const twin = measure(render())

    expect(twin.props.numberOfLines).toBeUndefined()
    expect(twin.props.accessibilityElementsHidden).toBe(true)
    expect(twin.props.importantForAccessibility).toBe('no-hide-descendants')
    expect(twin.props.style).toEqual(
      expect.arrayContaining([expect.objectContaining({ position: 'absolute', opacity: 0 })]),
    )
  })

  it('Given the font scale above 1.5, should clamp to the larger chapter lines', () => {
    windowScale.fontScale = 2
    const tree = render('Your Moon', sizes.astro.chapterLinesLarge)

    expect(body(tree)?.props.numberOfLines).toBe(sizes.astro.chapterLinesLarge)
    expect(tree.root.findAllByType('QuietAction' as never)).toHaveLength(0)
  })

  it('Given the text re-measures to fewer lines, should drop the keep-reading action', () => {
    const tree = render('Your Sun', sizes.astro.chapterLines + 2)

    act(() => measure(tree).props.onTextLayout({ nativeEvent: { lines: [{}] } }))

    expect(tree.root.findAllByType('QuietAction' as never)).toHaveLength(0)
  })
})
