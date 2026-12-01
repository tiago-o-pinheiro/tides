import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { HttpError } from '@tides/http-client'
import { spacing } from '@tides/styleguide'

vi.stubGlobal('__DEV__', false)

const { stub, ...mocks } = vi.hoisted(() => ({
  stub:
    (name: string) =>
    (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children),
  signInWithEmail: vi.fn(async (_body: unknown) => ({}) as never),
  adoptSession: vi.fn(async (_session: unknown) => {}),
  readPendingEmailConfirmation: vi.fn(async (): Promise<string | null> => null),
  clearCandidatePassword: vi.fn(),
  hazeShow: vi.fn(),
}))

vi.mock('react-native', () => ({
  View: stub('View'),
  Text: stub('Text'),
  TextInput: stub('TextInput'),
  StyleSheet: { create: (styles: unknown) => styles },
}))

vi.mock('react-native-reanimated', () => ({
  default: { View: stub('Animated.View') },
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../../../common/components', () => ({
  FormField: stub('FormField'),
  SecretField: stub('SecretField'),
  useHaze: () => ({ show: mocks.hazeShow, dismissAll: vi.fn(), dedupeReset: vi.fn() }),
}))

vi.mock('@tides/ui', () => ({
  QuietAction: stub('QuietAction'),
}))

vi.mock('../../language', () => ({
  useTranslate: () => (id: string) => id,
  useLanguage: () => ({ language: 'en' }),
}))

vi.mock('../../onboarding/components', () => ({
  useOnbTheme: () => ({ ink: '#fff', inkSecondary: '#ccc' }),
}))

vi.mock('../components', () => ({
  EmailAuthScreen: stub('EmailAuthScreen'),
}))

vi.mock('../lib/email-auth-api', () => ({ signInWithEmail: mocks.signInWithEmail }))

vi.mock('../lib/candidate-password-hold', () => ({
  clearCandidatePassword: mocks.clearCandidatePassword,
}))

vi.mock('../../../core/services/prefs', () => ({
  readPendingEmailConfirmation: mocks.readPendingEmailConfirmation,
}))

vi.mock('../../../core/services/auth', () => ({ adoptSession: mocks.adoptSession }))

import { SignInView } from './SignIn.view'

const PENDING_EMAIL = 'maria@example.com'

const flatStyle = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.map(flatStyle))
    : ((style ?? {}) as Record<string, unknown>)

const render = async (justReset = false) => {
  const onFinishConfirming = vi.fn()
  let tree: TestRenderer.ReactTestRenderer
  await act(async () => {
    tree = TestRenderer.create(
      createElement(SignInView, {
        justReset,
        onBack: vi.fn(),
        onCreate: vi.fn(),
        onForgot: vi.fn(),
        onFinishConfirming,
      }),
    )
  })
  const root = () => tree!.root
  const texts = () =>
    root()
      .findAllByType('Text' as never)
      .map((node) => node.props.children as string)

  return {
    root,
    texts,
    onFinishConfirming,
    textActionLabels: () =>
      root()
        .findAllByType('QuietAction' as never)
        .map((node) => node.props.label as string),
    typeEmail: (value: string) => {
      act(() => {
        ;(root().findByType('FormField' as never).props.onChangeText as (
          next: string,
        ) => void)(value)
      })
    },
    typePassword: (value: string) => {
      act(() => {
        ;(root().findByType('SecretField' as never).props.onChangeText as (
          next: string,
        ) => void)(value)
      })
    },
    commit: async () => {
      await act(async () => {
        ;(root().findByType('EmailAuthScreen' as never).props.onCommit as () => void)()
      })
    },
  }
}

describe('[SignInView]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.signInWithEmail.mockResolvedValue({} as never)
    mocks.readPendingEmailConfirmation.mockResolvedValue(null)
  })

  it('Given the screen mounts, should drop any password still held from a registration — this is the end of that flow', async () => {
    const view = await render()

    expect(view.root().findByType('EmailAuthScreen' as never).props.legalLine).toBe('courtesy')
    expect(mocks.clearCandidatePassword).toHaveBeenCalledTimes(1)
  })

  it('Given an address left unconfirmed, should carry it in the note and the verb in a quiet action, and route back to Confirm', async () => {
    mocks.readPendingEmailConfirmation.mockResolvedValue(PENDING_EMAIL)

    const view = await render()

    expect(view.texts()).toContain('auth.email.signin.pending.note')
    expect(view.textActionLabels()).toContain('auth.email.signin.pending.cta')

    act(() => {
      ;(
        view
          .root()
          .findAllByType('QuietAction' as never)
          .find((node) => node.props.label === 'auth.email.signin.pending.cta')!.props
          .onPress as () => void
      )()
    })

    expect(view.onFinishConfirming).toHaveBeenCalledWith(PENDING_EMAIL)
  })

  it('Given a reset just completed, should acknowledge it and hold back the unfinished-signup line — the two are mutually exclusive', async () => {
    mocks.readPendingEmailConfirmation.mockResolvedValue(PENDING_EMAIL)

    const view = await render(true)

    expect(view.texts()).toContain('auth.email.signin.ack.password-set')
    expect(view.texts()).not.toContain('auth.email.signin.pending.note')
  })

  it('Given the acknowledgement after a reset, should run its lines left under the left heading', async () => {
    const view = await render(true)
    const aligns = view
      .root()
      .findAllByType('Text' as never)
      .filter((node) =>
        [
          'auth.email.signin.ack.password-set',
          'auth.email.signin.ack.password-set.detail',
        ].includes(node.props.children as string),
      )
      .map((node) => flatStyle(node.props.style).textAlign)

    expect(aligns).toEqual(['left', 'left'])
  })

  it('Given details that did not sign the user in, should say so once without naming which of the three causes it was', async () => {
    mocks.signInWithEmail.mockRejectedValue(
      new HttpError({ status: 401, code: 'EMAIL_CREDENTIALS_INVALID', message: 'no' }),
    )
    const view = await render()
    view.typeEmail(PENDING_EMAIL)
    view.typePassword('whatever-it-was')

    await view.commit()

    expect(view.texts()).toContain('auth.email.signin.error')
  })

  it('Given the column tail passes under the floating footer, should end it in a quiet action rather than a pill dragged left by a negative margin', async () => {
    const view = await render()
    const forgot = view
      .root()
      .findAllByType('QuietAction' as never)
      .find((node) => node.props.label === 'auth.email.signin.forgot')!

    const wrappers = view
      .root()
      .findAllByType('View' as never)
      .map((node) => (node.props.style ?? {}) as Record<string, unknown>)

    expect(forgot.props.tone).toBe('tertiary')
    expect(forgot.props.scale).toBe('chrome')
    expect(wrappers.filter((style) => style.alignItems === 'flex-start')).toEqual([
      { alignItems: 'flex-start', marginTop: spacing[2] },
    ])
    expect(wrappers.every((style) => style.marginLeft === undefined)).toBe(true)
  })

  it('Given an address that is not one yet, should name the field and never reach the network', async () => {
    const view = await render()
    view.typeEmail('maria@')
    view.typePassword('whatever-it-was')

    await view.commit()

    expect(mocks.signInWithEmail).not.toHaveBeenCalled()
    expect(
      view.root().findByType('FormField' as never).props.hint,
    ).toBe('auth.email.error.email-invalid')
  })
})
