import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { DialSettledLine } from './dial-settled-line'

const mocks = vi.hoisted(() => ({ platformOS: 'ios' as 'ios' | 'android' }))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    StyleSheet: { create: (styles: unknown) => styles },
    get Platform() {
      return { OS: mocks.platformOS }
    },
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  class MockKeyframe {
    duration() {
      return this
    }
    delay() {
      return this
    }
    reduceMotion() {
      return this
    }
  }
  const fadeOut = { duration: () => fadeOut, easing: () => fadeOut }
  return {
    default: { Text: mockPrimitive('AnimatedText') },
    FadeOut: fadeOut,
    Keyframe: MockKeyframe,
    ReduceMotion: { Never: 'never' },
    Easing: { bezier: () => (t: number) => t },
  }
})

const render = () => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(DialSettledLine, {
        text: "That's it. That's the whole thing.",
        delayMs: 480,
        durationMs: 320,
      }),
    )
  })
  return renderer!
}

describe('[DialSettledLine]', () => {
  it('Given a settled line, should render the text passed in', () => {
    mocks.platformOS = 'ios'
    const renderer = render()

    const textNode = renderer.root.findByType('AnimatedText' as never)
    expect(textNode.props.children).toBe("That's it. That's the whole thing.")
  })

  it('Given iOS, should not set an accessibility live region — the announce is imperative there', () => {
    mocks.platformOS = 'ios'
    const renderer = render()

    const textNode = renderer.root.findByType('AnimatedText' as never)
    expect(textNode.props.accessibilityLiveRegion).toBeUndefined()
  })

  it('Given Android, should mark the line as a polite live region', () => {
    mocks.platformOS = 'android'
    const renderer = render()

    const textNode = renderer.root.findByType('AnimatedText' as never)
    expect(textNode.props.accessibilityLiveRegion).toBe('polite')
  })
})
