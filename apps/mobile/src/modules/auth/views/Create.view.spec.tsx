import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { HttpError } from '@tides/http-client'

vi.stubGlobal('__DEV__', false)

const { stub, ...mocks } = vi.hoisted(() => ({
  stub:
    (name: string) =>
    (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children),
  registerEmailAccount: vi.fn(async (_body: unknown) => {}),
  writePendingEmailConfirmation: vi.fn(async (_email: string) => {}),
  setCandidatePassword: vi.fn((_password: string) => {}),
  hazeShow: vi.fn(),
}))

vi.mock('react-native', () => ({
  View: stub('View'),
  Text: stub('Text'),
  TextInput: stub('TextInput'),
  StyleSheet: { create: (styles: unknown) => styles },
  Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
}))

vi.mock('react-native-reanimated', () => ({
  default: { View: stub('Animated.View'), Text: stub('Animated.Text') },
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('../../../common/components', () => ({
  FormField: stub('FormField'),
  SecretField: stub('SecretField'),
  useHaze: () => ({ show: mocks.hazeShow, dismissAll: vi.fn(), dedupeReset: vi.fn() }),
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

vi.mock('../lib/email-auth-api', () => ({
  registerEmailAccount: mocks.registerEmailAccount,
}))

vi.mock('../lib/candidate-password-hold', () => ({
  setCandidatePassword: mocks.setCandidatePassword,
}))

vi.mock('../../../core/services/prefs', () => ({
  writePendingEmailConfirmation: mocks.writePendingEmailConfirmation,
}))

import { CreateView } from './Create.view'

const VALID_EMAIL = 'maria@example.com'
const LONG_ENOUGH = 'a-long-enough-one'

const render = () => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(CreateView, {
        initialEmail: VALID_EMAIL,
        clearedAt: null,
        onBack: vi.fn(),
        onSent: vi.fn(),
        onSignIn: vi.fn(),
      }),
    )
  })
  const root = () => tree!.root
  const secret = () => root().findByType('SecretField' as never)
  const screen = () => root().findByType('EmailAuthScreen' as never)

  return {
    secret,
    screen,
    typePassword: (value: string) => {
      act(() => {
        ;(secret().props.onChangeText as (next: string) => void)(value)
      })
    },
    commit: async () => {
      await act(async () => {
        ;(screen().props.onCommit as () => void)()
      })
    },
  }
}

describe('[CreateView] the password floor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.registerEmailAccount.mockResolvedValue(undefined)
  })

  it('Given the screen loads, should state the floor once, statically, with nothing appended', () => {
    const view = render()

    expect(view.screen().props.legalLine).toBe('disclosure')
    expect(view.secret().props.hint).toBe('auth.email.password.floor')
    expect(view.secret().props.hintAppendix).toBeNull()
  })

  it('Given a short password, should say more rather than get louder — and never spend a request on it', async () => {
    const view = render()
    view.typePassword('short')

    await view.commit()

    expect(mocks.registerEmailAccount).not.toHaveBeenCalled()
    expect(view.secret().props.hint).toBe('auth.email.password.floor')
    expect(view.secret().props.hintAppendix).toBe('auth.email.password.floor.appendix')
  })

  it("Given the schema's 400 rather than the policy's 422, should render the same floor line — two status codes, one meaning", async () => {
    mocks.registerEmailAccount.mockRejectedValue(
      new HttpError({
        status: 400,
        code: 'VALIDATION_ERROR',
        message: 'body/password must NOT have fewer than 10 characters',
      }),
    )
    const view = render()
    view.typePassword(LONG_ENOUGH)

    await view.commit()

    expect(mocks.registerEmailAccount).toHaveBeenCalledTimes(1)
    expect(view.secret().props.hint).toBe('auth.email.password.floor')
    expect(view.secret().props.hintAppendix).toBe('auth.email.password.floor.appendix')
  })

  it('Given a guessable password, should describe the string rather than judge the person, and drop the appendix', async () => {
    mocks.registerEmailAccount.mockRejectedValue(
      new HttpError({ status: 422, code: 'PASSWORD_TOO_COMMON', message: 'no' }),
    )
    const view = render()
    view.typePassword(LONG_ENOUGH)

    await view.commit()

    expect(view.secret().props.hint).toBe('auth.email.error.password-too-common')
    expect(view.secret().props.hintAppendix).toBeNull()
  })

  it('Given a password that is the address, should say so in its own sentence', async () => {
    mocks.registerEmailAccount.mockRejectedValue(
      new HttpError({ status: 422, code: 'PASSWORD_LOOKS_LIKE_EMAIL', message: 'no' }),
    )
    const view = render()
    view.typePassword(LONG_ENOUGH)

    await view.commit()

    expect(view.secret().props.hint).toBe('auth.email.error.password-is-email')
  })

  it('Given a registration that lands, should hold the password in memory and remember the address to come back to', async () => {
    const view = render()
    view.typePassword(LONG_ENOUGH)

    await view.commit()

    expect(mocks.registerEmailAccount).toHaveBeenCalledWith({
      email: VALID_EMAIL,
      password: LONG_ENOUGH,
      locale: 'en',
    })
    expect(mocks.setCandidatePassword).toHaveBeenCalledWith(LONG_ENOUGH)
    expect(mocks.writePendingEmailConfirmation).toHaveBeenCalledWith(VALID_EMAIL)
  })
})
