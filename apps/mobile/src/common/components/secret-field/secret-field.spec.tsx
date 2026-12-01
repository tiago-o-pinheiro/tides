import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const { stub } = vi.hoisted(() => ({
  stub:
    (name: string) =>
    (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children),
}))

vi.mock('react-native', () => ({
  View: stub('View'),
  Text: stub('Text'),
  TextInput: stub('TextInput'),
  Pressable: stub('Pressable'),
  StyleSheet: { create: (styles: unknown) => styles },
}))

vi.mock('react-native-reanimated', () => ({
  default: { View: stub('Animated.View'), Text: stub('Animated.Text') },
  useSharedValue: (value: number) => ({ value }),
  useAnimatedStyle: () => ({}),
  withTiming: (value: number) => value,
  interpolateColor: () => '#000000',
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('expo-haptics', () => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../hooks/use-note-reveal', () => ({
  useNoteReveal: () => ({ entering: undefined, exiting: undefined }),
}))

vi.mock('../../../modules/language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('../../../modules/onboarding/components/onboarding.theme', () => ({
  useOnbTheme: () => ({
    ink: '#ffffff',
    inkSecondary: '#cccccc',
    inkTertiary: '#999999',
    hairline: '#333333',
    placeholder: '#666666',
  }),
}))

vi.mock(
  '../../../modules/tides/shared/components/hairline-field/hooks/use-focus-hairline',
  () => ({
    useFocusHairline: () => ({
      focusStyle: {},
      handleFocus: vi.fn(),
      handleBlur: vi.fn(),
    }),
  }),
)

import { SecretField } from './secret-field'

const inputProps = (purpose: 'existing' | 'new') => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(SecretField, {
        mode: 'dark' as const,
        purpose,
        value: '',
        onChangeText: vi.fn(),
      }),
    )
  })
  return tree!.root.findByType('TextInput' as never).props as Record<
    string,
    unknown
  >
}

describe('[SecretField]', () => {
  it('Given an existing password, should ask the platform to recall rather than generate', () => {
    const props = inputProps('existing')
    expect(props.textContentType).toBe('password')
    expect(props.autoComplete).toBe('password')
    expect(props.passwordRules).toBeUndefined()
  })

  it('Given a new password, should ask the platform to offer a generated one', () => {
    const props = inputProps('new')
    expect(props.textContentType).toBe('newPassword')
    expect(props.autoComplete).toBe('new-password')
    expect(props.passwordRules).toBe('minlength: 10;')
  })

  it('Given either purpose, should keep the value out of autocorrect and capitalisation', () => {
    for (const purpose of ['existing', 'new'] as const) {
      const props = inputProps(purpose)
      expect(props.secureTextEntry).toBe(true)
      expect(props.autoCapitalize).toBe('none')
      expect(props.autoCorrect).toBe(false)
    }
  })
})
