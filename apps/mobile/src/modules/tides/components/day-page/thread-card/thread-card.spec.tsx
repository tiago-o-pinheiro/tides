import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'
import { palettes, sizes, typography } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  reduceMotion: { current: false },
  scheme: { current: 'dark' as 'dark' | 'light' },
  fadeDuration: vi.fn(),
}))

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return { View: primitive('View'), Text: primitive('Text'), StyleSheet: { create: <T,>(styles: T) => styles } }
})
vi.mock('react-native-reanimated', () => {
  const builder = {
    duration: (value: number) => {
      mocks.fadeDuration(value)
      return builder
    },
    easing: () => builder,
  }
  return {
    default: {
      Text: (props: Record<string, unknown>) =>
        createElement('AnimatedText', props, (props as { children?: unknown }).children as never),
    },
    FadeIn: builder,
    Easing: { bezier: () => (progress: number) => progress },
  }
})
vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  Plate: (props: Record<string, unknown>) =>
    createElement('Plate', props, (props as { children?: unknown }).children as never),
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))
vi.mock('@tides/ui/hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion.current }))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes[mocks.scheme.current], scheme: mocks.scheme.current }),
    byScheme:
      <T,>(build: (colors: unknown, scheme: string) => T) =>
      (scheme: 'dark' | 'light') =>
        build(palettes[scheme], scheme),
  }
})
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))

import { ThreadCard } from './thread-card'

const offer = (state: string): Models.ThreadOffer => ({ label: 'la reunión', state, threadId: null })

let renderer!: TestRenderer.ReactTestRenderer

const render = (state: string) => {
  const handlers = { onKeep: vi.fn(), onDecline: vi.fn() }
  act(() => {
    renderer = TestRenderer.create(createElement(ThreadCard, { thread: offer(state), ...handlers }))
  })
  return handlers
}

const actionLabels = () =>
  renderer.root.findAll((node) => ['Button', 'QuietAction'].includes(String(node.type))).map((node) => node.props.label)

describe('[ThreadCard]', () => {
  beforeEach(() => {
    mocks.reduceMotion.current = false
    mocks.scheme.current = 'dark'
    mocks.fadeDuration.mockClear()
  })

  it('Given an open thread, should hold the thread glyph, the phrase, the ask and the two actions in one plate with no title', () => {
    render('open')

    expect(renderer.root.findAllByType('SectionHeader' as never)).toHaveLength(0)
    expect(renderer.root.findAllByType('Plate' as never)).toHaveLength(1)
    expect(renderer.root.findByType('ChromeGlyph' as never).props).toMatchObject({ name: 'thread', size: sizes.dayPage.threadGlyph })
    const lines = renderer.root.findAllByType('Text' as never).map((node) => node.props.children)
    expect(lines).toEqual(['la reunión', 'day.thread.ask'])
    expect(actionLabels()).toEqual(['day.thread.keep', 'day.thread.drop'])
    expect(renderer.root.findAllByType('Text' as never)[1]?.props.style.fontFamily).toBe(typography.body.fontFamily)
    expect(renderer.root.findByType('Button' as never).props).toMatchObject({ size: 'compact', variant: 'secondary' })
    expect(renderer.root.findByType('QuietAction' as never).props).toMatchObject({ tone: 'secondary', surface: 'plate' })
  })

  it('Given the keep button, should keep it, and the textAction should decline it', () => {
    const { onKeep, onDecline } = render('open')

    act(() => (renderer.root.findByType('Button' as never).props.onPress as () => void)())
    act(() => (renderer.root.findByType('QuietAction' as never).props.onPress as () => void)())

    expect(onKeep).toHaveBeenCalledTimes(1)
    expect(onDecline).toHaveBeenCalledTimes(1)
  })

  it('Given a kept thread, should say «Para la próxima vez.» as a status and offer nothing', () => {
    render('kept')

    const kept = renderer.root.findByType('AnimatedText' as never)
    expect(kept.props.children).toBe('day.thread.kept')
    expect(kept.props.accessibilityLiveRegion).toBe('polite')
    expect(actionLabels()).toEqual([])
  })

  it('Given a kept thread, should settle in by opacity over 220 ms, and at once under reduced motion', () => {
    render('kept')
    expect(mocks.fadeDuration).toHaveBeenLastCalledWith(220)

    mocks.reduceMotion.current = true
    act(() => renderer.unmount())
    render('kept')
    expect(mocks.fadeDuration).toHaveBeenLastCalledWith(0)
  })

  it('Given a declined thread, should render nothing', () => {
    render('declined')

    expect(renderer.toJSON()).toBeNull()
  })

  it('Given a thread already resumed, should render nothing', () => {
    render('resumed')

    expect(renderer.toJSON()).toBeNull()
  })

  it('Given light and dark, should render the same composition in both', () => {
    mocks.scheme.current = 'light'
    render('open')
    const light = actionLabels()
    act(() => renderer.unmount())
    mocks.scheme.current = 'dark'
    render('open')

    expect(actionLabels()).toEqual(light)
  })
})
