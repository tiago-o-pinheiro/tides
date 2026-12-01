import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({ reduceMotion: false }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return { Text: primitive('Text'), StyleSheet: { create: (styles: unknown) => styles } }
})
vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  const fade = { duration: () => ({ easing: () => 'fade-in' }) }
  return {
    default: { View: primitive('AnimatedView') },
    Easing: { bezier: () => (progress: number) => progress },
    FadeIn: fade,
  }
})
vi.mock('../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion }))

import { ThemeProvider } from '../../theme'
import { VoiceStatus } from './index'

const render = (props: { status: string; sub?: string }) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(ThemeProvider, { scheme: 'dark', children: createElement(VoiceStatus, props) }))
  })
  return renderer!.root
}

describe('[VoiceStatus]', () => {
  beforeEach(() => {
    mocks.reduceMotion = false
  })

  it('Given a status and a where-line, should be one polite live region reading both', () => {
    const root = render({ status: 'Tap to speak', sub: 'Written out on this phone.' })
    const region = root.findAll((node) => node.props.accessibilityLiveRegion === 'polite')[0]

    expect(region?.props.accessible).toBe(true)
    expect(region?.props.accessibilityLabel).toBe('Tap to speak. Written out on this phone.')
  })

  it('Given the lines, should clamp the status to two and the sub to three, both at the 1.3 ceiling', () => {
    const [status, sub] = render({ status: 'a', sub: 'b' }).findAllByType('Text' as never)

    expect([status?.props.numberOfLines, sub?.props.numberOfLines]).toEqual([2, 3])
    expect([status?.props.maxFontSizeMultiplier, sub?.props.maxFontSizeMultiplier]).toEqual([1.3, 1.3])
  })

  it('Given no sub, should render the status alone', () => {
    expect(render({ status: 'Listening…' }).findAllByType('Text' as never)).toHaveLength(1)
  })

  it('Given motion allowed, should cross-fade a change in; given reduced motion, swap instantly', () => {
    expect(render({ status: 'a' }).findAll((node) => (node.type as unknown) === 'AnimatedView')[0]?.props.entering).toBe('fade-in')
    mocks.reduceMotion = true
    expect(render({ status: 'a' }).findAll((node) => (node.type as unknown) === 'AnimatedView')[0]?.props.entering).toBeUndefined()
  })
})
