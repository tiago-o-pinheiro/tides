import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { HttpError } from '@tides/http-client'
import { layout } from '@tides/styleguide'

vi.stubGlobal('__DEV__', false)

const { stub, ...mocks } = vi.hoisted(() => ({
  stub:
    (name: string) =>
    (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children),
  confirmEmailAccount: vi.fn(async (_body: unknown) => ({}) as never),
  resendConfirmationCode: vi.fn(async (_body: unknown) => {}),
  adoptSession: vi.fn(async (_session: unknown) => {}),
  readCandidatePassword: vi.fn((): string | null => null),
  clearCandidatePassword: vi.fn(),
  hazeShow: vi.fn(),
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
  SecretField: stub('SecretField'),
  useHaze: () => ({ show: mocks.hazeShow, dismissAll: vi.fn(), dedupeReset: vi.fn() }),
}))

vi.mock('../../../common/hooks/use-note-reveal', () => ({
  useNoteReveal: () => ({ entering: undefined, exiting: undefined }),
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
  ResendSlot: stub('ResendSlot'),
}))

vi.mock('../lib/email-auth-api', () => ({
  confirmEmailAccount: mocks.confirmEmailAccount,
  resendConfirmationCode: mocks.resendConfirmationCode,
  requestPasswordReset: vi.fn(),
}))

vi.mock('../lib/candidate-password-hold', () => ({
  readCandidatePassword: mocks.readCandidatePassword,
  clearCandidatePassword: mocks.clearCandidatePassword,
}))

vi.mock('../../../core/services/auth', () => ({
  adoptSession: mocks.adoptSession,
}))

import { ConfirmView } from './Confirm.view'

const EMAIL = 'maria@example.com'
const CODE = '410937'
const HELD = 'a-long-enough-one'

const codeError = () =>
  new HttpError({ status: 400, code: 'EMAIL_CODE_INVALID', message: 'no' })

const passwordError = () =>
  new HttpError({ status: 401, code: 'EMAIL_CREDENTIALS_INVALID', message: 'no' })

const render = () => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ConfirmView, { email: EMAIL, onBack: vi.fn() }),
    )
  })
  const root = () => tree!.root
  const code = () => root().findByType('CodeField' as never)
  const screen = () => root().findByType('EmailAuthScreen' as never)
  const secrets = () => root().findAllByType('SecretField' as never)

  return {
    code,
    screen,
    secrets,
    typeCode: (value: string) => {
      act(() => {
        ;(code().props.onChange as (next: string) => void)(value)
      })
    },
    typePassword: (value: string) => {
      act(() => {
        ;(secrets()[0]!.props.onChangeText as (next: string) => void)(value)
      })
    },
    complete: async () => {
      await act(async () => {
        ;(code().props.onComplete as () => void)()
      })
    },
    commit: async () => {
      await act(async () => {
        ;(screen().props.onCommit as () => void)()
      })
    },
  }
}

describe('[ConfirmView]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.confirmEmailAccount.mockResolvedValue({} as never)
    mocks.readCandidatePassword.mockReturnValue(HELD)
  })

  it('Given the note under the sub, should start it at the screen gutter and run it left with the sub above it', () => {
    const view = render()
    let subTree: TestRenderer.ReactTestRenderer
    act(() => {
      subTree = TestRenderer.create(view.screen().props.sub as never)
    })
    const note = subTree!.root.findByType('Text' as never)
    const style = Object.assign({}, ...(note.props.style as object[])) as Record<string, unknown>

    expect(note.props.children).toBe('auth.email.confirm.note')
    expect(style.textAlign).toBe('left')
    expect(style.paddingHorizontal).toBe(layout.screenGutter)
  })

  it('Given the password is still in hand, should ask for the code and nothing else', () => {
    expect(render().secrets()).toHaveLength(0)
  })

  it('Given a cold start with nothing held, should grow one field downward and leave the top of the screen byte-identical', () => {
    mocks.readCandidatePassword.mockReturnValue(HELD)
    const happy = render()
    const happyCode = { ...happy.code().props }

    mocks.readCandidatePassword.mockReturnValue(null)
    const fallback = render()

    expect(fallback.secrets()).toHaveLength(1)
    expect(fallback.secrets()[0]!.props.hint).toBe('auth.email.confirm.password.hint')
    expect(fallback.screen().props.title).toBe(happy.screen().props.title)
    expect(fallback.code().props.accessibilityLabel).toBe(happyCode.accessibilityLabel)
    expect(fallback.code().props.autoFocus).toBe(happyCode.autoFocus)
  })

  it('Given a cold start, should ask for the password already chosen rather than invite a generated one', () => {
    mocks.readCandidatePassword.mockReturnValue(null)

    expect(render().secrets()[0]!.props.purpose).toBe('existing')
  })

  it('Given a wrong code, should say the code did not match and leave the password sentence alone', async () => {
    mocks.readCandidatePassword.mockReturnValue(null)
    mocks.confirmEmailAccount.mockRejectedValue(codeError())
    const view = render()
    view.typeCode(CODE)
    view.typePassword(HELD)

    await view.commit()

    expect(view.code().props.hint).toBe('auth.email.code.mismatch')
    expect(view.secrets()[0]!.props.hint).toBe('auth.email.confirm.password.hint')
  })

  it('Given a wrong password, should point at the password instead — the two failures have different recoveries', async () => {
    mocks.readCandidatePassword.mockReturnValue(null)
    mocks.confirmEmailAccount.mockRejectedValue(passwordError())
    const view = render()
    view.typeCode(CODE)
    view.typePassword(HELD)

    await view.commit()

    expect(view.secrets()[0]!.props.hint).toBe('auth.email.error.password-mismatch')
    expect(view.code().props.hint).toBeNull()
  })

  it('Given the sixth digit lands with the password still empty, should not fire a request that can only fail', async () => {
    mocks.readCandidatePassword.mockReturnValue(null)
    const view = render()
    view.typeCode(CODE)

    await view.complete()

    expect(mocks.confirmEmailAccount).not.toHaveBeenCalled()
    expect(view.screen().props.commitDisabled).toBe(true)
  })

  it('Given the sixth digit lands with the password in hand, should go, because nothing is missing', async () => {
    const view = render()
    view.typeCode(CODE)

    await view.complete()

    expect(mocks.confirmEmailAccount).toHaveBeenCalledWith({
      email: EMAIL,
      code: CODE,
      password: HELD,
    })
    expect(mocks.adoptSession).toHaveBeenCalledTimes(1)
    expect(mocks.clearCandidatePassword).toHaveBeenCalledTimes(1)
  })

  it('Given four wrong codes, should warn once at the edge and then rest the code rather than announce a lockout', async () => {
    mocks.confirmEmailAccount.mockRejectedValue(codeError())
    const view = render()

    for (let attempt = 1; attempt <= 3; attempt += 1) {
      view.typeCode(CODE)
      await view.commit()
      expect(view.code().props.hint).toBe('auth.email.code.mismatch')
    }

    view.typeCode(CODE)
    await view.commit()
    expect(view.code().props.hint).toBe('auth.email.code.mismatch.last')

    view.typeCode(CODE)
    await view.commit()
    expect(view.code().props.hint).toBeNull()
    expect(view.code().props.dimmed).toBe(true)
    expect(view.screen().props.commitLabel).toBe('auth.email.code.resend.cta')
  })

  it('Given a resend with no usable password, should ask for one rather than spend the address’s five-minute window', async () => {
    mocks.readCandidatePassword.mockReturnValue(null)
    const view = render()
    view.typePassword('short')

    await act(async () => {
      ;(
        view.screen().findByType('ResendSlot' as never).props.onResend as () => void
      )()
    })

    expect(mocks.resendConfirmationCode).not.toHaveBeenCalled()
    expect(view.secrets()[0]!.props.hintAppendix).toBe(
      'auth.email.password.floor.appendix',
    )
  })
})
