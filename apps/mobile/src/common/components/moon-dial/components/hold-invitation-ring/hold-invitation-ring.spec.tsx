import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { HoldInvitationRing } from './hold-invitation-ring'

const mocks = vi.hoisted(() => ({
  visible: true,
  reducedMotion: false,
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: mockPrimitive('AnimatedView') },
    useAnimatedStyle: (fn: () => unknown) => fn(),
    Easing: { bezier: () => (t: number) => t },
  }
})

vi.mock('./hooks/use-hold-invitation', () => ({
  useHoldInvitation: () => ({
    travel: { value: 0 },
    visible: mocks.visible,
    reducedMotion: mocks.reducedMotion,
  }),
}))

describe('[HoldInvitationRing]', () => {
  it('Given the invitation is not visible, should render nothing', () => {
    mocks.visible = false
    mocks.reducedMotion = false

    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(HoldInvitationRing, { orbSize: 200, value: null, holding: false }),
      )
    })

    expect(renderer!.toJSON()).toBeNull()
  })

  it('Given the invitation is visible under reduced motion, should render a static ring', () => {
    mocks.visible = true
    mocks.reducedMotion = true

    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(HoldInvitationRing, { orbSize: 200, value: 2, holding: false }),
      )
    })

    const tree = renderer!.toJSON()
    expect(tree).not.toBeNull()
    expect((tree as { type: string }).type).toBe('View')
  })

  it('Given the invitation is visible with motion enabled, should render the animated ring', () => {
    mocks.visible = true
    mocks.reducedMotion = false

    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(HoldInvitationRing, { orbSize: 200, value: 2, holding: false }),
      )
    })

    const tree = renderer!.toJSON()
    expect(tree).not.toBeNull()
    expect((tree as { type: string }).type).toBe('AnimatedView')
  })
})
