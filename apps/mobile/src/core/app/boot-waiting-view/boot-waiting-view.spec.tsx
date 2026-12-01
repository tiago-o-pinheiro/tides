import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  copy: { show: false } as { show: false } | { show: true; textKey: string },
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    StyleSheet: { create: (styleMap: unknown) => styleMap },
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { Text: mockPrimitive('AnimatedText') },
    Easing: { bezier: () => (t: number) => t },
  }
})

vi.mock('../../../modules/onboarding/components/wordmark', () => ({
  Wordmark: () => createElement('Wordmark'),
}))

vi.mock('../../../modules/language', () => ({
  useTranslate: () => (key: string) => key,
}))

vi.mock('./hooks/use-boot-waiting-copy', () => ({
  useBootWaitingCopy: () => mocks.copy,
}))

vi.mock('./hooks/use-line-breath', () => ({
  useLineBreath: () => ({}),
}))

import { BootWaitingView } from './boot-waiting-view'

const renderView = () => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(BootWaitingView, { authStatus: 'loading' }))
  })
  return renderer
}

describe('[BootWaitingView]', () => {
  it('Given the grace delay has not elapsed, should render only the Wordmark', () => {
    mocks.copy = { show: false }

    const renderer = renderView()

    expect(renderer.root.findAllByType('Wordmark' as never)).toHaveLength(1)
    expect(renderer.root.findAllByType('AnimatedText' as never)).toHaveLength(0)
  })

  it('Given the grace delay has elapsed, should render the translated boot line below the Wordmark', () => {
    mocks.copy = { show: true, textKey: 'app.boot.settling' }

    const renderer = renderView()

    const line = renderer.root.findByType('AnimatedText' as never)
    expect(line.props.children).toBe('app.boot.settling')
  })

  it('Given the status resolves to holding, should render the holding copy key', () => {
    mocks.copy = { show: true, textKey: 'app.boot.holding' }

    const renderer = renderView()

    const line = renderer.root.findByType('AnimatedText' as never)
    expect(line.props.children).toBe('app.boot.holding')
  })
})
