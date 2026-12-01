import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.stubGlobal('__DEV__', false)

const mocks = vi.hoisted(() => ({
  platform: { OS: 'ios' as 'ios' | 'android' },
  windowHeight: 844,
  start: vi.fn(),
  openDocument: vi.fn(),
  openURL: vi.fn(),
  useHazeClearance: vi.fn(),
  pressOptions: [] as { primaryProgress?: unknown }[],
}))

const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
  createElement(name, props, (props as { children?: ReactNode }).children)

vi.mock('react-native', () => ({
  View: mockPrimitive('View'),
  Text: mockPrimitive('Text'),
  Pressable: mockPrimitive('Pressable'),
  Linking: { openURL: mocks.openURL },
  StyleSheet: { create: (styles: unknown) => styles },
  useWindowDimensions: () => ({ width: 390, height: mocks.windowHeight }),
  get Platform() {
    return { OS: mocks.platform.OS }
  },
}))

vi.mock('react-native-reanimated', () => ({
  default: { createAnimatedComponent: (component: unknown) => component },
  useSharedValue: (value: number) => ({ value }),
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 34, left: 0, right: 0 }),
}))

vi.mock('../../../../common/components', () => ({
  useHaze: () => ({ show: vi.fn() }),
  useHazeClearance: mocks.useHazeClearance,
}))

vi.mock('@tides/ui', () => ({
  usePressAnimation: (options: { onPress: () => void; primaryProgress?: unknown }) => {
    mocks.pressOptions.push(options)
    return {
      animatedStyle: {},
      handlePress: options.onPress,
      handlePressIn: vi.fn(),
      handlePressOut: vi.fn(),
    }
  },
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({
    scheme: 'dark',
    colors: {
      text: { primary: 'ink', secondary: 'ink-secondary' },
      background: { base: 'canvas' },
      surface: { button: 'surface-button' },
      material: { sheetFallback: 'sheet-fallback' },
    },
  }),
}))

vi.mock('../../../../common/hooks/use-open-document', () => ({
  useOpenDocument: () => ({
    failedToOpen: false,
    openDocument: mocks.openDocument,
  }),
}))

vi.mock('../../../language', () => ({
  useTranslate: () => (id: string) => id,
  useLanguage: () => ({ language: 'en' }),
}))

vi.mock('../../../../core/constants/legal-urls', () => ({
  privacyUrl: () => 'https://tides.app/privacy',
  termsUrl: () => 'https://tides.app/terms',
}))

vi.mock('../apple-mark', () => ({
  AppleMark: (props: Record<string, unknown>) => createElement('AppleMark', props),
}))

vi.mock('../google-mark', () => ({
  GoogleMark: (props: Record<string, unknown>) => createElement('GoogleMark', props),
}))

vi.mock('../terms-line', () => ({
  TermsLine: (props: Record<string, unknown>) => createElement('TermsLine', props),
}))

vi.mock('../why-sign-in-sheet', () => ({
  WhySignInSheet: (props: Record<string, unknown>) => createElement('WhySignInSheet', props),
}))

vi.mock('../../hooks/use-provider-sign-in', () => ({
  useProviderSignIn: () => ({ pending: null, error: null, start: mocks.start }),
}))

const renderFooter = async (
  props: Record<string, unknown> = {},
  onFooterLayout?: (event: unknown) => void,
) => {
  vi.resetModules()
  const { SignInFooter } = await import('./sign-in-footer')
  const { FooterLayoutProvider } = await import('../footer-layout.context')
  const footer = createElement(SignInFooter, props)
  let tree: TestRenderer.ReactTestRenderer | null = null
  await act(async () => {
    tree = TestRenderer.create(
      onFooterLayout === undefined
        ? footer
        : createElement(FooterLayoutProvider, { value: onFooterLayout }, footer),
    )
  })
  return (tree as unknown as TestRenderer.ReactTestRenderer).root
}

const buttons = (root: TestRenderer.ReactTestInstance) =>
  root
    .findAll((node) => node.props.accessibilityRole === 'button' && typeof node.type === 'string')
    .map((node) => node)

const fillOf = (button: TestRenderer.ReactTestInstance) => {
  const style = button.props.style as Array<Record<string, unknown>>
  return style.find((entry) => entry.backgroundColor !== undefined)?.backgroundColor
}

const labelsOf = (root: TestRenderer.ReactTestInstance) =>
  buttons(root).map((button) => button.props.accessibilityLabel as string)

const orderOf = (root: TestRenderer.ReactTestInstance) =>
  root
    .findAll(() => true)
    .map((node) => String(node.type))
    .filter((name) => ['Pressable', 'QuietAction', 'TermsLine'].includes(name))

describe('[SignInFooter]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given Android, should offer Google on the ink fill and the email door as an equal surface button', async () => {
    mocks.platform.OS = 'android'

    const root = await renderFooter({ onEmail: vi.fn() })
    const [google, email] = buttons(root)

    expect(labelsOf(root)).toEqual(['onboarding.google.cta.a11y', 'auth.email.entry.a11y'])
    expect(fillOf(google!)).toBe('ink')
    expect(fillOf(email!)).toBe('surface-button')
    expect(
      root.findAllByType('AppleMark' as unknown as React.ComponentType),
    ).toHaveLength(0)
    expect(
      root.findAllByType('QuietAction' as unknown as React.ComponentType).map((node) => node.props.label),
    ).toEqual(['signin.why'])
  })

  it('Given iOS, should offer Apple on ink, Google on the surface fill, then email as a bare action', async () => {
    mocks.platform.OS = 'ios'

    const root = await renderFooter({ onEmail: vi.fn() })
    const [apple, google] = buttons(root)

    expect(labelsOf(root)).toEqual(['onboarding.apple.cta.a11y', 'onboarding.google.cta.a11y'])
    expect(fillOf(apple!)).toBe('ink')
    expect(fillOf(google!)).toBe('surface-button')
    expect(
      root.findAllByType('QuietAction' as unknown as React.ComponentType).map((node) => node.props.label),
    ).toEqual(['auth.email.entry', 'signin.why'])
  })

  it('Given the panel, should end with the Terms line and then the why link, and never use sage', async () => {
    mocks.platform.OS = 'ios'

    const root = await renderFooter({ onEmail: vi.fn() })

    expect(orderOf(root)).toEqual([
      'Pressable',
      'Pressable',
      'QuietAction',
      'TermsLine',
      'QuietAction',
    ])
    expect(JSON.stringify(root.props)).not.toContain('sage')
  })

  it('Given the why link is tapped, should open the why sheet and close it again', async () => {
    mocks.platform.OS = 'android'

    const root = await renderFooter()
    const sheet = () => root.findByType('WhySignInSheet' as unknown as React.ComponentType)
    const why = root.findByType('QuietAction' as unknown as React.ComponentType)

    expect(sheet().props.visible).toBe(false)
    act(() => {
      ;(why.props.onPress as () => void)()
    })
    expect(sheet().props.visible).toBe(true)
    act(() => {
      ;(sheet().props.onClose as () => void)()
    })
    expect(sheet().props.visible).toBe(false)
  })

  it('Given a provider button is pressed, should start that provider sign-in', async () => {
    mocks.platform.OS = 'ios'

    const root = await renderFooter()
    const [apple, google] = buttons(root)
    act(() => {
      ;(apple!.props.onPress as () => void)()
      ;(google!.props.onPress as () => void)()
    })

    expect(mocks.start).toHaveBeenNthCalledWith(1, 'apple')
    expect(mocks.start).toHaveBeenNthCalledWith(2, 'google')
  })

  it('Given the email door is pressed, should call onEmail', async () => {
    mocks.platform.OS = 'android'
    const onEmail = vi.fn()

    const root = await renderFooter({ onEmail })
    act(() => {
      ;(buttons(root)[1]!.props.onPress as () => void)()
    })

    expect(onEmail).toHaveBeenCalledTimes(1)
  })

  it('Given the panel is measured, should report to the scaffold sink and clear the haze above it', async () => {
    mocks.platform.OS = 'ios'
    const { sizes } = await import('@tides/styleguide')
    const sink = vi.fn()

    const root = await renderFooter({}, sink)
    const panel = root
      .findAllByType('View' as unknown as React.ComponentType)
      .find((node) => node.props.onLayout !== undefined)!
    const event = { nativeEvent: { layout: { height: 300 } } }
    act(() => {
      ;(panel.props.onLayout as (event: unknown) => void)(event)
    })

    expect(sink).toHaveBeenCalledWith(event)
    expect(mocks.useHazeClearance).toHaveBeenLastCalledWith(
      sizes.onboardingFooterFalloff + 300 - sizes.onboardingFooterFalloff,
    )
  })

  it('Given the legal links are tapped, should open them through the hardened opener', async () => {
    mocks.platform.OS = 'ios'

    const root = await renderFooter()
    const termsLine = root.findByType('TermsLine' as unknown as React.ComponentType)
    act(() => {
      ;(termsLine.props.onTerms as () => void)()
      ;(termsLine.props.onPrivacy as () => void)()
    })

    expect(mocks.openDocument).toHaveBeenCalledWith('https://tides.app/terms')
    expect(mocks.openDocument).toHaveBeenCalledWith('https://tides.app/privacy')
    expect(mocks.openURL).not.toHaveBeenCalled()
  })

  it('Given A.1, should seat the terms line on the compact spacing', async () => {
    const root = await renderFooter()

    const termsLine = root.findByType('TermsLine' as unknown as React.ComponentType)

    expect(termsLine.props.compact).toBe(true)
    expect(termsLine.props.fontScaleCeiling).toBeUndefined()
  })

  it('Given a short screen, should hold the terms line to the compact ceiling', async () => {
    mocks.windowHeight = 667

    const root = await renderFooter()

    expect(
      root.findByType('TermsLine' as unknown as React.ComponentType).props.fontScaleCeiling,
    ).toBe(1.15)
    mocks.windowHeight = 844
  })

  it('Given the two text actions, should hold each in a 44 touch box that cannot reach its neighbour', async () => {
    mocks.platform.OS = 'ios'

    const root = await renderFooter({ onEmail: vi.fn() })
    const boxes = root
      .findAllByType('View' as unknown as React.ComponentType)
      .filter((view) => view.findAllByType('QuietAction' as unknown as React.ComponentType).length === 1)
      .filter((view) => view.parent?.type !== undefined && view.children.length === 1)

    expect(boxes).toHaveLength(2)
    for (const box of boxes) {
      expect(JSON.stringify(box.props.style)).toContain('"minHeight":44')
    }
  })

  it('Given the Android email button, should press with the quiet wash while the ink Google button keeps scale only', async () => {
    mocks.platform.OS = 'android'
    mocks.pressOptions.length = 0

    await renderFooter({ onEmail: vi.fn() })

    expect(mocks.pressOptions.map((options) => options.primaryProgress !== undefined)).toEqual([
      false,
      true,
    ])
  })
})
