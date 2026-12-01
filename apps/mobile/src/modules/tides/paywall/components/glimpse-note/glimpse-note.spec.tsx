import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { duration } from '@tides/styleguide'

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    StyleSheet: { create: (styleMap: unknown) => styleMap },
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  const builder = (name: string) => {
    const chain: Record<string, unknown> = { motion: name }
    chain.duration = (value: number) => {
      chain.durationMs = value
      return chain
    }
    chain.easing = () => chain
    chain.withInitialValues = () => chain
    return chain
  }
  return {
    default: { View: mockPrimitive('AnimatedView') },
    Easing: { bezier: () => (progress: number) => progress },
    FadeIn: builder('enter'),
    LinearTransition: builder('layout'),
  }
})

vi.mock('@tides/ui', () => ({
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))

const mocks = vi.hoisted(() => ({ reduceMotion: false }))

vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

import { GlimpseNote } from './glimpse-note'

const hostName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const renderNote = () => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(GlimpseNote, { onSeePaywall: () => {} }))
  })
  return renderer!
}

const rootOf = (renderer: TestRenderer.ReactTestRenderer) =>
  renderer.root.find((node) => hostName(node) === 'AnimatedView')

describe('[GlimpseNote] the column re-frames, it does not jump (light-chapter-spec §17.4)', () => {
  it('Given motion is allowed, should re-frame over the page layout duration when the column above it changes height', () => {
    mocks.reduceMotion = false
    const layout = rootOf(renderNote()).props.layout as { motion: string; durationMs: number }

    expect(layout.motion).toBe('layout')
    expect(layout.durationMs).toBe(duration.expand)
  })

  it('Given reduced motion, should carry no layout transition', () => {
    mocks.reduceMotion = true

    expect(rootOf(renderNote()).props.layout).toBeUndefined()
  })
})
