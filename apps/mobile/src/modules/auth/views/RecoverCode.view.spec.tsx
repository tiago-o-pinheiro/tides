import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useEffect, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { EMAIL_AUTH_MAX_ATTEMPTS } from '@tides/models'

vi.stubGlobal('__DEV__', false)

const { stub, subheadMounts } = vi.hoisted(() => ({
  stub:
    (name: string) =>
    (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children),
  subheadMounts: [] as string[],
}))

vi.mock('react-native', () => ({
  View: stub('View'),
  Text: stub('Text'),
  TextInput: stub('TextInput'),
  StyleSheet: { create: (styles: unknown) => styles },
  AppState: { addEventListener: () => ({ remove: () => {} }) },
}))

vi.mock('react-native-reanimated', () => ({
  default: { View: stub('Animated.View') },
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../../../common/components', () => ({
  CodeField: stub('CodeField'),
  useHaze: () => ({ show: vi.fn(), dismissAll: vi.fn(), dedupeReset: vi.fn() }),
}))

vi.mock('../../../common/hooks/use-note-reveal', () => ({
  useNoteReveal: () => ({ entering: undefined, exiting: undefined }),
}))

vi.mock('../../language', () => ({
  useTranslate: () => (id: string) => id,
  useLanguage: () => ({ language: 'en' }),
}))

vi.mock('../../onboarding/components', () => ({
  OnbSubhead: ({ children }: { children?: ReactNode }) => {
    useEffect(() => {
      subheadMounts.push(String(children))
    }, [])
    return createElement('OnbSubhead', {}, children)
  },
  useOnbTheme: () => ({ ink: '#fff', inkSecondary: '#ccc' }),
}))

vi.mock('../components', () => ({
  EmailAuthScreen: (props: Record<string, unknown>) =>
    createElement('EmailAuthScreen', props, props.sub as ReactNode, props.children as ReactNode),
  ResendSlot: stub('ResendSlot'),
}))

vi.mock('../lib/email-auth-api', () => ({
  requestPasswordReset: vi.fn(async () => {}),
  resendConfirmationCode: vi.fn(async () => {}),
}))

import { RecoverCodeView } from './RecoverCode.view'

const EMAIL = 'maria@example.com'

const render = (rejectedAt: number | null = null) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(RecoverCodeView, {
        email: EMAIL,
        rejectedAt,
        clearedAt: null,
        onBack: vi.fn(),
        onContinue: vi.fn(),
      }),
    )
  })

  const reject = (at: number) => {
    act(() => {
      tree!.update(
        createElement(RecoverCodeView, {
          email: EMAIL,
          rejectedAt: at,
          clearedAt: at,
          onBack: vi.fn(),
          onContinue: vi.fn(),
        }),
      )
    })
  }

  return {
    subhead: () => tree!.root.findByType('OnbSubhead' as never).props.children,
    field: () => tree!.root.findByType('CodeField' as never),
    reject,
  }
}

describe('[RecoverCodeView]', () => {
  beforeEach(() => {
    subheadMounts.length = 0
  })

  it('Given an arrival, should say the code is on its way and put no note beside the field', () => {
    const view = render()

    expect(view.subhead()).toBe('auth.email.recover.confirm.sub')
    expect(view.field().props.hint).toBeNull()
  })

  it('Given a rejected code, should replace the stale subhead with the answer rather than leave the screen unchanged', () => {
    const view = render()

    view.reject(1)

    expect(view.subhead()).toBe('auth.email.recover.confirm.sub.rejected')
  })

  it('Given the rejection is the reason the screen returned, should announce it rather than merely draw it', () => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(RecoverCodeView, {
          email: EMAIL,
          rejectedAt: 1,
          clearedAt: 1,
          onBack: vi.fn(),
          onContinue: vi.fn(),
        }),
      )
    })
    const announced = tree!.root.findByType('Animated.View' as never)

    expect(announced.props.accessibilityRole).toBe('alert')
    expect(announced.props.accessibilityLiveRegion).toBe('polite')
  })

  it('Given the subhead already carries the mismatch, should leave the field note to the edge warning alone', () => {
    const view = render()

    view.reject(1)

    expect(view.field().props.hint).toBeNull()
  })

  it('Given the last try, should put that one warning next to the digits being retried', () => {
    const view = render()

    for (let attempt = 1; attempt < EMAIL_AUTH_MAX_ATTEMPTS; attempt += 1) {
      view.reject(attempt)
    }

    expect(view.field().props.hint).toBe('auth.email.code.mismatch.last')
  })

  it('Given a second rejection carrying the same sentence, should reveal it again rather than look frozen', () => {
    const view = render()

    view.reject(1)
    view.reject(2)

    expect(subheadMounts).toEqual([
      'auth.email.recover.confirm.sub',
      'auth.email.recover.confirm.sub.rejected',
      'auth.email.recover.confirm.sub.rejected',
    ])
  })
})
