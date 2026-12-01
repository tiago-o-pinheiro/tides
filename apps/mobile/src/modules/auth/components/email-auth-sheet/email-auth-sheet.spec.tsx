import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

type StubProps = Record<string, (...args: never[]) => void> & Record<string, unknown>

const mocks = vi.hoisted(() => ({
  sheet: { current: null as null | Record<string, unknown> },
  views: {} as Record<string, StubProps>,
  cushion: 0,
}))

vi.mock('react-native', () => ({
  View: (props: Record<string, unknown>) =>
    createElement('View', props, (props as { children?: ReactNode }).children),
  StyleSheet: { create: (styles: unknown) => styles },
  Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
}))

vi.mock('react-native-reanimated', () => ({
  default: {},
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  IconButton: (props: Record<string, unknown>) => createElement('IconButton', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

vi.mock('../../../../common/components', () => ({}))

vi.mock('../../../../common/hooks/use-keyboard-cushion', () => ({
  useKeyboardCushion: () => ({ cushion: mocks.cushion, keyboardMs: 250 }),
}))

vi.mock('../../../../common/hooks/use-open-document', () => ({
  useOpenDocument: () => ({ openDocument: vi.fn() }),
}))

vi.mock('../../../language', () => ({
  useTranslate: () => (id: string) => id,
  useLanguage: () => ({ language: 'en' }),
}))

vi.mock('../../../onboarding/components', () => ({
  TermsLine: (props: Record<string, unknown>) => createElement('TermsLine', props),
}))

vi.mock('../../../onboarding/components/auth-sheet', () => ({
  AuthSheet: (props: Record<string, unknown>) => {
    mocks.sheet.current = props
    return null
  },
}))

vi.mock('../../views/SignIn.view', async () => ({ SignInView: (await stubView('signIn')) }))
vi.mock('../../views/Create.view', async () => ({ CreateView: (await stubView('create')) }))
vi.mock('../../views/Confirm.view', async () => ({ ConfirmView: (await stubView('confirm')) }))
vi.mock('../../views/Recover.view', async () => ({ RecoverView: (await stubView('recover')) }))
vi.mock('../../views/RecoverCode.view', async () => ({
  RecoverCodeView: await stubView('recoverCode'),
}))
vi.mock('../../views/Reset.view', async () => ({ ResetView: (await stubView('reset')) }))

async function stubView(name: string) {
  const { useContext, useLayoutEffect } = await import('react')
  const { EmailSheetContext } = await import('../email-auth-screen/email-sheet-context')
  return (props: StubProps) => {
    const slot = useContext(EmailSheetContext)
    mocks.views[name] = props
    useLayoutEffect(() => {
      slot?.register({
        title: `${name}.title`,
        body: [createElement('Field', { key: 'field' })],
        commitLabel: `${name}.commit`,
        onCommit: () => {},
        commitDisabled: false,
        commitLoading: false,
        ghostLabel: undefined,
        onGhost: undefined,
        legalLine: 'none',
      })
    })
    return null
  }
}

import { EmailAuthSheet } from './email-auth-sheet'

const sheetProps = () => mocks.sheet.current as Record<string, unknown>

const render = (onClose = vi.fn(), visible = true) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(EmailAuthSheet, { visible, onClose }))
  })
  return {
    onClose,
    tree: tree!,
    rerender: (next: boolean) => {
      act(() => {
        tree.update(createElement(EmailAuthSheet, { visible: next, onClose }))
      })
    },
  }
}

const dismiss = () => {
  act(() => {
    ;(sheetProps().onBack as () => void)()
  })
}

const call = (name: string, prop: string, ...args: unknown[]) => {
  act(() => {
    ;(mocks.views[name]?.[prop] as (...a: unknown[]) => void)(...args)
  })
}

describe('EmailAuthSheet', () => {
  beforeEach(() => {
    mocks.sheet.current = null
    mocks.views = {}
    mocks.cushion = 0
  })

  it('Given the sheet opens, should show the sign-in step with no back button and its fields in the body', () => {
    render()
    expect(sheetProps().title).toBe('signIn.title')
    expect(sheetProps().leading).toBeUndefined()
    expect((sheetProps().children as unknown[]).length).toBe(1)
  })

  it('Given sign-in asks to create, should show the create step with a back button', () => {
    render()
    call('signIn', 'onCreate')
    expect(sheetProps().title).toBe('create.title')
    expect(sheetProps().leading).toBeDefined()
  })

  it('Given a deeper step, should step back on dismiss and close only from the first step', () => {
    const { onClose } = render()
    call('signIn', 'onCreate')
    dismiss()
    expect(sheetProps().title).toBe('signIn.title')
    expect(onClose).not.toHaveBeenCalled()
    dismiss()
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Given a deeper step, should close the whole sheet from the X, the backdrop and the drag', () => {
    const { onClose } = render()
    call('signIn', 'onCreate')
    act(() => {
      ;(sheetProps().onClose as () => void)()
    })
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(sheetProps().title).toBe('create.title')
  })

  it('Given create sent a code, should open confirm with that email', () => {
    render()
    call('signIn', 'onCreate')
    call('create', 'onSent', 'a@b.co')
    expect(sheetProps().title).toBe('confirm.title')
    expect(mocks.views.confirm?.email).toBe('a@b.co')
  })

  it('Given the reset step is done, should land on sign-in with the just-reset note', () => {
    render()
    call('signIn', 'onForgot', 'a@b.co')
    call('recover', 'onSent', 'a@b.co')
    call('recoverCode', 'onContinue', '123456')
    expect(mocks.views.reset?.code).toBe('123456')
    call('reset', 'onDone')
    expect(sheetProps().title).toBe('signIn.title')
    expect(mocks.views.signIn?.justReset).toBe(true)
    expect(sheetProps().leading).toBeUndefined()
  })

  it('Given the reset code was rejected, should return to the code step marked as rejected', () => {
    render()
    call('signIn', 'onForgot', 'a@b.co')
    call('recover', 'onSent', 'a@b.co')
    call('recoverCode', 'onContinue', '123456')
    call('reset', 'onCodeRejected')
    expect(sheetProps().title).toBe('recoverCode.title')
    expect(typeof mocks.views.recoverCode?.rejectedAt).toBe('number')
  })

  it('Given the sheet is closed and opened again, should start over on sign-in', () => {
    const { rerender } = render()
    call('signIn', 'onCreate')
    rerender(false)
    rerender(true)
    expect(sheetProps().title).toBe('signIn.title')
    expect(sheetProps().leading).toBeUndefined()
  })

  it('Given the keyboard is up, should lift the foot by the cushion', () => {
    mocks.cushion = 300
    render()
    const foot = sheetProps().foot as { props: { style: { marginBottom: number } } }
    expect(foot.props.style.marginBottom).toBe(300)
  })
})
