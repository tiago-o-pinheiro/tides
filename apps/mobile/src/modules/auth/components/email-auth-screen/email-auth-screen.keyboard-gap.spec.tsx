import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { duration, easing, sizes } from '@tides/styleguide'

const { stub, device } = vi.hoisted(() => ({
  stub: (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children),
  device: {
    os: 'ios' as 'ios' | 'android',
    insetBottom: 34,
    reportedKeyboardHeight: 0,
    eventDuration: undefined as number | undefined,
    reduceMotion: false,
    listeners: new Map<string, (event: unknown) => void>(),
    timings: [] as { to: number; duration: number; easing: unknown }[],
  },
}))

vi.mock('react-native', () => ({
  View: stub('View'),
  Text: stub('Text'),
  StyleSheet: { create: (styles: unknown) => styles },
  Platform: {
    get OS() {
      return device.os
    },
  },
  Keyboard: {
    addListener: (name: string, listener: (event: unknown) => void) => {
      device.listeners.set(name, listener)
      return { remove: () => device.listeners.delete(name) }
    },
  },
}))

vi.mock('react-native-reanimated', async () => {
  const { useRef } = await vi.importActual<typeof import('react')>('react')
  return {
    default: { View: stub('View') },
    Easing: { bezier: () => (progress: number) => progress },
    useSharedValue: (initial: number) => {
      const ref = useRef<{ value: number } | null>(null)
      if (ref.current === null) ref.current = { value: initial }
      return ref.current
    },
    withTiming: (to: number, config: { duration: number; easing: unknown }) => {
      device.timings.push({ to, duration: config.duration, easing: config.easing })
      return to
    },
  }
})

vi.mock('../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => device.reduceMotion,
}))

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: device.insetBottom, left: 0, right: 0 }),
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
  useLanguage: () => ({ language: 'es' }),
}))

vi.mock('../../../../common/hooks/use-open-document', () => ({
  useOpenDocument: () => ({ openDocument: vi.fn() }),
}))

vi.mock('../../../onboarding/components', async () => ({
  OnbHeading: stub('OnbHeading'),
  OnboardingStepTransition: stub('OnboardingStepTransition'),
  TermsLine: (await import('../../../onboarding/components/terms-line/terms-line')).TermsLine,
  ScreenScaffold: (props: Record<string, unknown>) =>
    createElement('ScreenScaffold', props, props.children as ReactNode, props.footer as ReactNode),
  PairedFooter: (await import('../../../onboarding/components/paired-footer/paired-footer'))
    .PairedFooter,
  useOnbTheme: () => ({ inkSecondary: '#cccccc', inkTertiary: '#999999', hairline: '#444444', canvas: '#0f1519' }),
}))

import { EmailAuthScreen } from './email-auth-screen'
import { TermsLine } from '../../../onboarding/components/terms-line/terms-line'

const KEYBOARD_TOP_ABOVE_SCREEN_EDGE = 336

const DEVICES = [
  { name: 'a Face ID iPhone', os: 'ios', insetBottom: 34 },
  { name: 'Android with gesture navigation', os: 'android', insetBottom: 24 },
  { name: 'Android with three-button navigation', os: 'android', insetBottom: 48 },
] as const

const reportedHeightFor = (os: 'ios' | 'android', insetBottom: number, keyboardTop: number) =>
  os === 'ios' ? keyboardTop : keyboardTop - insetBottom

const settledValue = (value: unknown): unknown =>
  typeof value === 'object' && value !== null && 'value' in value ? (value as { value: unknown }).value : value

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.filter(Boolean).map(flatten))
    : Object.fromEntries(
        Object.entries((style ?? {}) as Record<string, unknown>).map(([key, value]) => [key, settledValue(value)]),
      )

const showEventOn = (os: 'ios' | 'android') => (os === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow')
const hideEventOn = (os: 'ios' | 'android') => (os === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide')

const fireKeyboard = (name: string, height: number) => {
  act(() => {
    device.listeners.get(name)?.({ endCoordinates: { height }, duration: device.eventDuration })
  })
}

const render = (legalLine: 'courtesy' | 'disclosure') => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(EmailAuthScreen, {
        title: 'auth.email.signin.title',
        onBack: vi.fn(),
        commitLabel: 'auth.email.signin.cta',
        onCommit: vi.fn(),
        legalLine,
        children: createElement('FormField', {}),
      }),
    )
  })
  if (device.reportedKeyboardHeight > 0) fireKeyboard(showEventOn(device.os), device.reportedKeyboardHeight)
  const seatedNode = () =>
    tree.root.findAllByType('View' as never).find((node) => {
      const style = flatten(node.props.style)
      return style.position === 'absolute' && style.bottom !== undefined
    })!
  const seatedBottom = () => flatten(seatedNode().props.style).bottom as number
  const inner = tree.root
    .findAllByType('View' as never)
    .find((node) => flatten(node.props.style).alignItems === 'stretch')!
  return {
    footerBottom: seatedBottom(),
    seatedBottom,
    seated: flatten(seatedNode().props.style),
    inner,
  }
}

const withDevice = (os: 'ios' | 'android', insetBottom: number, keyboardTop: number) => {
  device.os = os
  device.insetBottom = insetBottom
  device.reportedKeyboardHeight = keyboardTop === 0 ? 0 : reportedHeightFor(os, insetBottom, keyboardTop)
}

beforeEach(() => {
  withDevice('ios', 34, 0)
  device.eventDuration = undefined
  device.reduceMotion = false
  device.timings = []
  device.listeners.clear()
})

describe('[EmailAuthScreen] the footer over the keyboard, A.2', () => {
  it.each(DEVICES)(
    'Given sign in with the keyboard up on $name, should seat «Entrar» sixteen above the keys',
    ({ os, insetBottom }) => {
      withDevice(os, insetBottom, KEYBOARD_TOP_ABOVE_SCREEN_EDGE)

      const { footerBottom } = render('courtesy')

      expect(footerBottom - KEYBOARD_TOP_ABOVE_SCREEN_EDGE).toBe(sizes.onboardingFooterKeyboardGap)
      expect(footerBottom - KEYBOARD_TOP_ABOVE_SCREEN_EDGE).toBe(16)
    },
  )

  it.each(DEVICES)(
    'Given create with the keyboard up on $name, should seat the compact terms line, the footer\'s last element, sixteen above the keys',
    ({ os, insetBottom }) => {
      withDevice(os, insetBottom, KEYBOARD_TOP_ABOVE_SCREEN_EDGE)

      const { footerBottom, seated, inner } = render('disclosure')
      const last = inner.children[inner.children.length - 1] as TestRenderer.ReactTestInstance
      const lastLine = last.findByType('Text' as never)

      expect(last.type).toBe(TermsLine)
      expect(last.props.compact).toBe(true)
      expect(flatten(lastLine.props.style).marginTop).toBe(0)
      expect(flatten(lastLine.props.style).marginBottom).toBeUndefined()
      expect(flatten(inner.props.style).paddingBottom).toBeUndefined()
      expect(seated.paddingBottom).toBeUndefined()
      expect(footerBottom - KEYBOARD_TOP_ABOVE_SCREEN_EDGE).toBe(16)
    },
  )

  it.each(DEVICES)(
    'Given the keyboard down on $name, should rest both footers one lift above the safe area, exactly where they rest today',
    ({ os, insetBottom }) => {
      withDevice(os, insetBottom, 0)

      expect(render('courtesy').footerBottom).toBe(sizes.onboardingFooterLift + insetBottom)
      expect(render('disclosure').footerBottom).toBe(28 + insetBottom)
    },
  )
})

describe('[EmailAuthScreen] the footer rides the keyboard, A.2', () => {
  it.each(['courtesy', 'disclosure'] as const)(
    'Given an iPhone with the %s line, should move the footer as the keyboard starts to rise, over the keyboard\'s own duration on silk',
    (legalLine) => {
      withDevice('ios', 34, 0)
      device.eventDuration = 250
      const { seatedBottom } = render(legalLine)
      device.timings = []

      fireKeyboard('keyboardWillShow', KEYBOARD_TOP_ABOVE_SCREEN_EDGE)

      expect(device.listeners.has('keyboardDidShow')).toBe(false)
      expect(device.timings).toEqual([{ to: 16 + KEYBOARD_TOP_ABOVE_SCREEN_EDGE, duration: 250, easing: easing.silk }])
      expect(seatedBottom()).toBe(16 + KEYBOARD_TOP_ABOVE_SCREEN_EDGE)
    },
  )

  it('Given an iPhone, should move the footer back down as the keyboard starts to fall, to where it rests today', () => {
    withDevice('ios', 34, KEYBOARD_TOP_ABOVE_SCREEN_EDGE)
    device.eventDuration = 250
    const { seatedBottom } = render('courtesy')
    device.timings = []

    fireKeyboard('keyboardWillHide', KEYBOARD_TOP_ABOVE_SCREEN_EDGE)

    expect(device.timings).toEqual([{ to: 28 + 34, duration: 250, easing: easing.silk }])
    expect(seatedBottom()).toBe(28 + 34)
  })

  it('Given Android, should glide once the keyboard has settled, over 260 since the event carries no duration', () => {
    withDevice('android', 24, 0)
    const { seatedBottom } = render('courtesy')
    device.timings = []

    fireKeyboard('keyboardDidShow', KEYBOARD_TOP_ABOVE_SCREEN_EDGE - 24)

    expect(device.listeners.has('keyboardWillShow')).toBe(false)
    expect(device.timings).toEqual([{ to: 16 + KEYBOARD_TOP_ABOVE_SCREEN_EDGE, duration: duration.slow, easing: easing.silk }])
    expect(seatedBottom()).toBe(16 + KEYBOARD_TOP_ABOVE_SCREEN_EDGE)
  })

  it('Given reduced motion, should seat the footer at once with no glide', () => {
    withDevice('ios', 34, 0)
    device.reduceMotion = true
    device.eventDuration = 250
    const { seatedBottom } = render('courtesy')

    fireKeyboard('keyboardWillShow', KEYBOARD_TOP_ABOVE_SCREEN_EDGE)

    expect(device.timings).toEqual([])
    expect(seatedBottom()).toBe(16 + KEYBOARD_TOP_ABOVE_SCREEN_EDGE)
  })
})
