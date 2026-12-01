import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  baseProps: { current: null as Record<string, unknown> | null },
}))

vi.mock('react-native', () => ({
  View: (props: Record<string, unknown>) => createElement('View', props, props.children as never),
  StyleSheet: { create: (styles: unknown) => styles },
}))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('expo-haptics', () => ({ impactAsync: mocks.impactAsync, ImpactFeedbackStyle: { Light: 'light' } }))
vi.mock('@tides/ui', () => ({
  AvatarButton: (props: Record<string, unknown>) => {
    mocks.baseProps.current = props
    return null
  },
  initialOf: (name: string) => name.trim().charAt(0).toUpperCase(),
}))

import { AvatarButton } from './avatar-button'

describe('[AvatarButton] app wrapper', () => {
  it('Given a name, should pass its initial and pair a Light haptic with the press', () => {
    const onPress = vi.fn()
    act(() => {
      TestRenderer.create(createElement(AvatarButton, { name: 'mara', onPress, accessibilityLabel: 'You' }))
    })

    expect(mocks.baseProps.current).toMatchObject({ initial: 'M', accessibilityLabel: 'You' })
    act(() => (mocks.baseProps.current!.onPress as () => void)())

    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})
