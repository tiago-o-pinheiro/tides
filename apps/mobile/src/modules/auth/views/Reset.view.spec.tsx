import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.stubGlobal('__DEV__', false)

const { stub, ...mocks } = vi.hoisted(() => ({
  stub:
    (name: string) =>
    (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children),
  setNewPassword: vi.fn(async (_body: unknown) => {}),
  hazeShow: vi.fn(),
}))

vi.mock('react-native', () => ({
  View: stub('View'),
  Text: stub('Text'),
  StyleSheet: { create: (styles: unknown) => styles },
  Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
}))

vi.mock('react-native-reanimated', () => ({
  default: { View: stub('Animated.View'), Text: stub('Animated.Text') },
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../../../common/components', () => ({
  SecretField: stub('SecretField'),
  useHaze: () => ({ show: mocks.hazeShow, dismissAll: vi.fn(), dedupeReset: vi.fn() }),
}))

vi.mock('../../language', () => ({
  useTranslate: () => (id: string) => id,
  useLanguage: () => ({ language: 'en' }),
}))

vi.mock('../../onboarding/components', () => ({
  OnbSubhead: stub('OnbSubhead'),
  useOnbTheme: () => ({ ink: '#fff', inkSecondary: '#ccc' }),
}))

vi.mock('../components', () => ({
  EmailAuthScreen: stub('EmailAuthScreen'),
}))

vi.mock('../lib/email-auth-api', () => ({
  setNewPassword: mocks.setNewPassword,
}))

import { ResetView } from './Reset.view'

const render = () => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ResetView, {
        email: 'maria@example.com',
        code: '410937',
        onBack: vi.fn(),
        onDone: vi.fn(),
        onCodeRejected: vi.fn(),
      }),
    )
  })
  return tree!.root.findByType('SecretField' as never)
}

describe('[ResetView]', () => {
  it('Given a password being chosen, should let the platform offer a generated one', () => {
    expect(render().props.purpose).toBe('new')
  })
})
