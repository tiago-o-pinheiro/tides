import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { layout, sizes } from '@tides/styleguide'

const { stub, mocks } = vi.hoisted(() => ({
  stub: (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children),
  mocks: {
    locale: 'en',
    cushion: 0,
    openDocument: vi.fn(),
  },
}))

vi.mock('react-native', () => ({
  View: stub('View'),
  StyleSheet: { create: (styles: unknown) => styles },
}))

vi.mock('react-native-reanimated', () => ({
  default: { View: stub('View') },
  Easing: { bezier: () => (progress: number) => progress },
  useSharedValue: (initial: number) => ({ value: initial }),
  withTiming: (to: number) => to,
}))

vi.mock('../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => false,
}))

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}))

vi.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: Record<string, unknown>) => createElement('LinearGradient', props),
}))

vi.mock('../../../../common/components', () => ({  useHazeClearance: vi.fn(),
}))

vi.mock('@tides/ui', () => ({
  Button: stub('Button'),
  IconButton: stub('IconButton'),
  FooterApron: stub('FooterApron'),
  FooterEdgeFalloff: stub('FooterEdgeFalloff'),
  QuietAction: stub('QuietAction'),
}))

vi.mock('../../../language', () => ({
  useTranslate: () => (id: string) => id,
  useLanguage: () => ({ language: mocks.locale }),
}))

vi.mock('../../../../common/hooks/use-open-document', () => ({
  useOpenDocument: () => ({ openDocument: mocks.openDocument }),
}))

vi.mock('../../../../common/hooks/use-keyboard-cushion', () => ({
  useKeyboardCushion: () => ({ cushion: mocks.cushion, keyboardMs: 250 }),
}))

// The real PairedFooter, because this spec is about one number resolving
// identically on both sides of it; a stub would prove nothing.
vi.mock('../../../onboarding/components', async () => ({
  footerSlot: (
    await import('../../../onboarding/components/paired-footer/paired-footer')
  ).footerSlot,
  OnbHeading: stub('OnbHeading'),
  OnboardingStepTransition: stub('OnboardingStepTransition'),
  TermsLine: stub('TermsLine'),
  ScreenScaffold: (props: Record<string, unknown>) =>
    createElement('ScreenScaffold', props, props.children as ReactNode, props.footer as ReactNode),
  PairedFooter: (await import('../../../onboarding/components/paired-footer/paired-footer'))
    .PairedFooter,
  useOnbTheme: () => ({ inkSecondary: '#cccccc', canvas: '#0f1519' }),
}))

import { EmailAuthScreen } from './email-auth-screen'
import { EmailSheetContext } from './email-sheet-context'
import { PairedFooter } from '../../../onboarding/components/paired-footer/paired-footer'

const settledValue = (value: unknown): unknown =>
  typeof value === 'object' && value !== null && 'value' in value ? (value as { value: unknown }).value : value

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.filter(Boolean).map(flatten))
    : Object.fromEntries(
        Object.entries((style ?? {}) as Record<string, unknown>).map(([key, value]) => [key, settledValue(value)]),
      )

const render = (legalLine: 'none' | 'courtesy' | 'disclosure' = 'none') => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(EmailAuthScreen, {
        title: 'auth.email.signin.title',
        onBack: vi.fn(),
        commitLabel: 'auth.email.signin.cta',
        onCommit: vi.fn(),
        ghostLabel: 'auth.email.signin.create',
        onGhost: vi.fn(),
        legalLine,
        children: createElement('FormField', {}),
      }),
    )
  })
  const views = tree!.root.findAllByType('View' as never)
  const styles = views.map((node) => flatten(node.props.style))
  return {
    root: tree!.root,
    footer: () => tree!.root.findByType(PairedFooter),
    columnNode: () =>
      views.find((node) => {
        const style = flatten(node.props.style)
        return style.gap !== undefined && style.width === '100%'
      })!,
    scaffold: tree!.root.findByType('ScreenScaffold' as never),
    column: styles.find((style) => style.gap !== undefined && style.width === '100%')!,
    footerInner: styles.find((style) => style.alignItems === 'stretch')!,
  }
}

describe('[EmailAuthScreen]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.locale = 'en'
    mocks.cushion = 0
  })

  it('Given the field column and the commit button share one screen gutter, should resolve both to the same edge', () => {
    const { column, footerInner } = render()

    expect(column.paddingHorizontal).toBe(layout.screenGutter)
    expect(footerInner.paddingHorizontal).toBe(layout.screenGutter)
    expect(column.paddingHorizontal).toBe(footerInner.paddingHorizontal)
  })

  it('Given a reading measure constrains prose and never a control, should leave the column uncapped', () => {
    const { column } = render()

    expect(column.maxWidth).toBeUndefined()
    expect(column.maxWidth).not.toBe(sizes.text.narrowMeasure)
    expect(column.alignSelf).toBeUndefined()
  })

  it.each(['en', 'es', 'pt-br'] as const)(
    'Given the email screen is in %s, should open both live legal documents in that locale',
    (locale) => {
      mocks.locale = locale
      const { root } = render('courtesy')
      const line = root.findByType('TermsLine' as never)

      act(() => {
        line.props.onTerms()
        line.props.onPrivacy()
      })

      expect(mocks.openDocument.mock.calls).toEqual([
        [`https://tidesjournal.app/${locale}/terms`],
        [`https://tidesjournal.app/${locale}/privacy`],
      ])
    },
  )

  it('Given another email step uses the shared screen, should leave its footer without the legal line', () => {
    const { root } = render()

    expect(root.findAllByType('TermsLine' as never)).toHaveLength(0)
  })

  it('Given the keyboard is up, should settle the field column onto the commit rather than centre it over a hole', () => {
    mocks.cushion = 288

    expect(render().scaffold.props.contentGravity).toBe('bottom')
  })

  it('Given the keyboard is down, should leave the resting composition centred exactly as before', () => {
    expect(render().scaffold.props.contentGravity).toBe('centre')
  })

  it('Given the keyboard is up on a sign-in, should seat the commit alone in the footer and take the courtesy line out of the band above the keys', () => {
    mocks.cushion = 288
    const { root, footer } = render('courtesy')

    expect(footer().findAllByType('Button' as never)).toHaveLength(1)
    expect(footer().findAllByType('QuietAction' as never)).toHaveLength(0)
    expect(root.findAllByType('TermsLine' as never)).toHaveLength(0)
  })

  it('Given the keyboard is up where the commit forms a contract, should keep the disclosure seated on the button', () => {
    mocks.cushion = 288
    const { root, footer } = render('disclosure')

    expect(footer().findAllByType('QuietAction' as never)).toHaveLength(0)
    expect(root.findByType('TermsLine' as never).props.compact).toBe(true)
  })

  it('Given the keyboard is down, should hold the resting footer whole and unseated', () => {
    const { root, footer } = render('disclosure')

    expect(footer().findAllByType('Button' as never)).toHaveLength(1)
    expect(root.findByType('TermsLine' as never).props.compact).toBe(false)
  })

  it.each([0, 288])(
    'Given a cushion of %i, should keep the second way in reachable as the last item of the field column, after the fields and before the commit',
    (cushion) => {
      mocks.cushion = cushion
      const { root, columnNode } = render('courtesy')
      const [fields, ghostWrap] = columnNode().children as TestRenderer.ReactTestInstance[]
      const ghost = root.findByType('QuietAction' as never)

      expect(root.findAllByType('QuietAction' as never)).toHaveLength(1)
      expect(fields!.type).toBe('FormField')
      expect(ghostWrap!.findByType('QuietAction' as never)).toBe(ghost)
      expect(flatten(ghostWrap!.props.style).alignSelf).toBe('flex-start')
      expect(ghost.props).toMatchObject({
        scale: 'chrome',
        tone: 'secondary',
        label: 'auth.email.signin.create',
      })
      expect(ghost.props).not.toHaveProperty('underline')
    },
  )

  it('Given a lifted composition, should hand the scaffold the same cushion the footer sits on', () => {
    mocks.cushion = 288
    const { scaffold, root } = render()
    const seatedFooter = root
      .findAllByType('View' as never)
      .map((node) => flatten(node.props.style))
      .find((style) => style.position === 'absolute' && style.bottom !== undefined)!

    expect(scaffold.props.extraReserve).toBe(288)
    expect(seatedFooter.bottom).toBe(sizes.onboardingFooterKeyboardGap + 288 + 34)
  })

  it('Given the keyboard\'s own pace, should hand it to the footer so the footer rides with it', () => {
    mocks.cushion = 288
    const { root } = render()
    const footer = root.find((node) => typeof node.type === 'function' && node.props.keyboardCushion === 288)

    expect(footer.props.keyboardMs).toBe(250)
  })

  it('Given a sheet slot, should hand its chrome to the sheet and draw nothing itself', () => {
    const register = vi.fn()
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(
          EmailSheetContext.Provider,
          { value: { register } },
          createElement(EmailAuthScreen, {
            title: 'auth.email.signin.title',
            onBack: vi.fn(),
            commitLabel: 'auth.email.signin.cta',
            onCommit: vi.fn(),
            legalLine: 'courtesy',
            children: createElement('FormField', {}),
          }),
        ),
      )
    })

    expect(tree!.toJSON()).toBeNull()
    expect(register).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'auth.email.signin.title',
        commitLabel: 'auth.email.signin.cta',
        legalLine: 'courtesy',
      }),
    )
  })
})
