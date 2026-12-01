vi.mock('../echoes/astrology-offer-card/astrology-offer-state', () => ({ recordAstrologyOffer: vi.fn(async () => {}) }))
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.hoisted(() => {
  ;(globalThis as unknown as { __DEV__: boolean }).__DEV__ = false
})

const { order, ...mocks } = vi.hoisted(() => {
  const callOrder: string[] = []
  const track =
    (name: string, resolved: unknown = undefined) =>
    vi.fn(() => {
      callOrder.push(name)
      return resolved
    })
  return {
    order: callOrder,
    hardwareBack: null as (() => boolean) | null,
    onDismissStart: track('onDismissStart'),
    impactAsync: track('haptic', Promise.resolve()),
    performSignOut: track('performSignOut', Promise.resolve()),
    deleteMe: track('deleteMe', Promise.resolve(true)),
    clearQueryStore: track('clearQueryStore'),
    clearTodayEntryCache: track('clearTodayEntryCache'),
    clearAllPersistedCaches: track('clearAllPersistedCaches'),
    clearMoonSignCache: track('clearMoonSignCache'),
    outboxClear: track('outboxClear', Promise.resolve()),
    clearUserCache: track('clearUserCache'),
    resetFirstCheckinFlag: track('resetFirstCheckinFlag', Promise.resolve()),
    resetTrialWelcomeFlag: track('resetTrialWelcomeFlag', Promise.resolve()),
    resetTrialEndingFlag: track('resetTrialEndingFlag', Promise.resolve()),
    clearAppleIdentity: track('clearAppleIdentity', Promise.resolve()),
    clearPendingEmailConfirmation: track(
      'clearPendingEmailConfirmation',
      Promise.resolve(),
    ),
    resetSessionGlimpse: track('resetSessionGlimpse'),
    clearPendingOnboardingMood: track('clearPendingOnboardingMood'),
    clearNotifySession: track('clearNotifySession', Promise.resolve()),
    clearTokens: track('clearTokens', Promise.resolve()),
    authSetGuest: track('authSetGuest'),
  }
})

vi.mock('../../../core/services/prefs/notify-invite', () => ({ markNotifyChoiceMade: vi.fn(async () => {}) }))
vi.mock('../../health', () => ({ useAppleHealthWriteHeld: () => false }))
vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    ScrollView: mockPrimitive('ScrollView'),
    StyleSheet: {
      create: (styles: unknown) => styles,
      absoluteFill: {},
      absoluteFillObject: {},
    },
    BackHandler: { addEventListener: (_event: string, handler: () => boolean) => { mocks.hardwareBack = handler; return { remove: () => { mocks.hardwareBack = null } } } },
    Keyboard: { dismiss: () => {} },
    Platform: { OS: 'android', Version: 18 },
    useWindowDimensions: () => ({ width: 390, height: 844, scale: 3, fontScale: 1 }),
    AccessibilityInfo: {
      isReduceMotionEnabled: () => Promise.resolve(false),
      addEventListener: () => ({ remove: () => {} }),
    },
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: {
      View: mockPrimitive('AnimatedView'),
      Text: mockPrimitive('AnimatedText'),
      ScrollView: mockPrimitive('AnimatedScrollView'),
      createAnimatedComponent: (Component: unknown) => Component,
    },
    runOnJS: (fn: (...args: never[]) => unknown) => (...args: never[]) => fn(...args),
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useAnimatedScrollHandler: () => () => {},
    useSharedValue: (initial: unknown) => ({ value: initial }),
    withTiming: (
      toValue: unknown,
      _config?: unknown,
      callback?: (finished: boolean) => void,
    ) => {
      callback?.(true)
      return toValue
    },
    withSequence: (...values: unknown[]) => values[values.length - 1],
    interpolate: (
      value: number,
      input: readonly [number, number],
      output: readonly [number, number],
    ) => {
      const [inMin, inMax] = input
      const [outMin, outMax] = output
      const t = Math.min(1, Math.max(0, (value - inMin) / (inMax - inMin)))
      return outMin + t * (outMax - outMin)
    },
    Extrapolation: { CLAMP: 'clamp' },
    Easing: {
      bezier: () => (t: number) => t,
      out: (fn: unknown) => fn,
      inOut: (fn: unknown) => fn,
      linear: (t: number) => t,
      cubic: (t: number) => t,
    },
  }
})

vi.mock('react-native-gesture-handler', () => {
  const chainable = (): Record<string, unknown> => {
    const gesture: Record<string, unknown> = {}
    gesture.activeOffsetY = () => gesture
    gesture.onBegin = () => gesture
    gesture.onUpdate = () => gesture
    gesture.onEnd = () => gesture
    gesture.simultaneousWithExternalGesture = () => gesture
    return gesture
  }
  return {
    Gesture: {
      Pan: () => chainable(),
      Native: () => ({}),
    },
    GestureDetector: (props: { children: unknown }) => props.children,
  }
})

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))

vi.mock('expo-blur', () => ({
  BlurView: (props: Record<string, unknown>) => createElement('BlurView', props),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('./components/settings-section-list', () => ({
  SettingsSectionList: () => null,
}))

vi.mock('./components/settings-top-edge', () => ({
  SettingsTopEdge: () => null,
}))

vi.mock('./components/detail-shell', () => {
  const passthroughChildren = (props: { children?: unknown }) =>
    (props.children ?? null) as never
  return {
    DetailShell: passthroughChildren,
    DetailTitle: passthroughChildren,
    DetailHeader: () => null,
    DetailBody: passthroughChildren,
  }
})

const { stub } = vi.hoisted(() => ({
  stub: (label: string) => (props: Record<string, unknown>) => createElement('Stub', { label, ...props }),
}))

vi.mock('./components/details/name-detail', () => ({ NameDetail: stub('name') }))
vi.mock('./components/details/email-detail', () => ({ EmailDetail: stub('email') }))
vi.mock('./components/details/language-detail', () => ({ LanguageDetail: stub('language') }))
vi.mock('./components/details/lens-detail', () => ({ LensDetail: stub('lens') }))
vi.mock('./components/details/theme-detail', () => ({ ThemeDetail: stub('theme') }))
vi.mock('./components/details/notify-master-detail', () => ({
  NotifyMasterDetail: stub('notify-master'),
}))
vi.mock('./components/details/trigger-detail', () => ({ TriggerDetail: stub('trigger') }))
vi.mock('./components/details/hour-detail', () => ({ HourDetail: stub('hour') }))
vi.mock('./components/details/location-detail', () => ({ LocationDetail: stub('location') }))
vi.mock('./components/details/astrology-layer-detail', () => ({
  AstrologyLayerDetail: stub('astrology-toggle'),
}))
vi.mock('./components/details/birth-date-detail', () => ({
  BirthDateDetail: stub('birth-date'),
}))
vi.mock('./components/details/birth-time-detail', () => ({
  BirthTimeDetail: stub('birth-time'),
}))
vi.mock('./components/details/birth-place-detail', () => ({
  BirthPlaceDetail: stub('birth-place'),
}))
vi.mock('./components/details/birth-remove-detail', () => ({
  BirthRemoveDetail: stub('birth-remove'),
}))
vi.mock('../../health/apple-health-pref', () => ({ clearAppleHealthEnabled: async () => {} }))
vi.mock('./components/details/apple-health-detail', () => ({
  AppleHealthDetail: stub('apple-health'),
}))
vi.mock('./components/details/data-toggle-detail', () => ({
  DataToggleDetail: stub('data-toggle'),
}))
vi.mock('./components/details/export-detail', () => ({ ExportDetail: stub('export') }))
vi.mock('./components/details/resources-detail', () => ({
  ResourcesDetail: stub('resources'),
}))
vi.mock('./components/details/feedback-detail', () => ({ FeedbackDetail: stub('feedback') }))
vi.mock('./components/details/legal-detail', () => ({ LegalDetail: stub('legal') }))

vi.mock('../../../common/components', () => ({  useHaze: () => ({ show: vi.fn() }),
}))

vi.mock('@tides/ui', () => ({
  Button: (props: { onPress?: () => void; label: string }) =>
    createElement('CommitButtonMock', { testID: 'commit-button', onPress: props.onPress }),
  QuietAction: () => null,
}))

vi.mock('../../../core/services/auth', () => ({
  performSignOut: mocks.performSignOut,
  authStore: { setGuest: mocks.authSetGuest },
  clearTokens: mocks.clearTokens,
  clearUserCache: mocks.clearUserCache,
}))

vi.mock('../../../core/services/auth/auth-store', () => ({
  useAuth: () => ({
    user: {
      id: 'user-1',
      name: 'Riley',
      email: 'riley@example.com',
      birthDate: null,
      birthTime: null,
      birthPlace: null,
      aiReflectionsEnabled: true,
      resurfacingEnabled: true,
    },
  }),
}))

vi.mock('../../../core/services/purchases/use-premium', () => ({
  usePremium: () => ({
    isPremium: false,
    hasStoreEntitlement: false,
    isTrialOnly: false,
    paywallEnabled: true,
  }),
}))

vi.mock('../../../core/services/purchases', () => ({
  usePremium: () => ({ hasStoreEntitlement: false }),
}))

vi.mock('../../language', () => ({
  useLanguage: () => ({ language: 'en', setLanguage: vi.fn(async () => true) }),
  useTranslate: () => (id: string) => id,
}))

vi.mock('../../notifications', () => ({
  useNotifyPrefsContext: () => ({
    loaded: true,
    prefs: {
      master: false,
      moonPhase: false,
      moonSign: false,
      newInsight: false,
      dailyReminder: false,
      dailyReminderHour: 20,
    },
    permissionGranted: false,
    permission: 'unknown',
    requestPermission: vi.fn(async () => {}),
    update: vi.fn(async () => {}),
  }),
  requestPermissionIfNeeded: vi.fn(async () => 'granted'),
  clearNotifySession: mocks.clearNotifySession,
  preloadNotificationsRuntime: vi.fn(),
  useDevTestNotification: () => undefined,
}))

vi.mock('../you-edits/patch-me', () => ({ patchMe: vi.fn(async () => {}) }))

vi.mock('../../../core/services/prefs/ios-ai-permission', () => ({
  markIosAiPermissionChoice: vi.fn(async () => {}),
}))

vi.mock('../you-edits/reset-astrology-layer-data', () => ({
  resetAstrologyLayerData: vi.fn(),
}))

vi.mock('../you-edits/remove-birth-details', () => ({
  removeBirthDetails: vi.fn(async () => true),
}))

vi.mock('../you-edits/account-actions', () => ({ deleteMe: mocks.deleteMe }))

vi.mock('../settings-wheel/hooks/use-delete-subscription-notice', () => ({
  useDeleteSubscriptionNotice: () => null,
}))

vi.mock('../paywall/lib/manage-subscriptions', () => ({
  openManageSubscriptions: vi.fn(async () => {}),
}))

vi.mock('../../../core/services/cache', () => ({
  clearAllPersistedCaches: mocks.clearAllPersistedCaches,
}))

vi.mock('../../../core/services/outbox', () => ({
  outboxStore: { clear: mocks.outboxClear },
}))

vi.mock('../../../core/services/prefs', () => ({
  clearAppleIdentity: mocks.clearAppleIdentity,
  clearPendingEmailConfirmation: mocks.clearPendingEmailConfirmation,
  clearPendingOnboardingMood: mocks.clearPendingOnboardingMood,
  resetFirstCheckinFlag: mocks.resetFirstCheckinFlag,
  resetTrialEndingFlag: mocks.resetTrialEndingFlag,
  resetTrialWelcomeFlag: mocks.resetTrialWelcomeFlag,
}))

vi.mock('../hooks/use-moon-in-sign', () => ({
  clearMoonSignCache: mocks.clearMoonSignCache,
}))

vi.mock('../hooks/use-today-entry-cache', () => ({
  clearTodayEntryCache: mocks.clearTodayEntryCache,
}))

vi.mock('../paywall/hooks/use-glimpse', () => ({
  resetSessionGlimpse: mocks.resetSessionGlimpse,
}))

vi.mock('@tides/react-kit', () => ({ clearQueryStore: mocks.clearQueryStore }))

import { SettingsListView } from './settings-list.view'

const flush = async (): Promise<void> => {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
  })
}

describe('[SettingsListView]', () => {
  beforeEach(() => {
    order.length = 0
    mocks.onDismissStart.mockClear()
    mocks.impactAsync.mockClear()
    mocks.performSignOut.mockClear()
    mocks.deleteMe.mockClear()
    mocks.clearQueryStore.mockClear()
    mocks.clearTodayEntryCache.mockClear()
    mocks.clearAllPersistedCaches.mockClear()
    mocks.clearMoonSignCache.mockClear()
    mocks.outboxClear.mockClear()
    mocks.clearUserCache.mockClear()
    mocks.resetFirstCheckinFlag.mockClear()
    mocks.resetTrialWelcomeFlag.mockClear()
    mocks.resetTrialEndingFlag.mockClear()
    mocks.clearAppleIdentity.mockClear()
    mocks.clearPendingEmailConfirmation.mockClear()
    mocks.resetSessionGlimpse.mockClear()
    mocks.clearPendingOnboardingMood.mockClear()
    mocks.clearNotifySession.mockClear()
    mocks.clearTokens.mockClear()
    mocks.authSetGuest.mockClear()
  })

  it('Given a sign-out confirm, should fire the dismiss haptic before handing off to performSignOut', async () => {
    const onClose = vi.fn(() => order.push('onClose'))
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(SettingsListView, {
          onClose,
          onDismissStart: mocks.onDismissStart,
          canvas: 'today',
          initialDetail: { kind: 'signout' },
        }),
      )
    })
    await flush()

    await act(async () => {
      renderer!.root.findByProps({ testID: 'commit-button' }).props.onPress()
    })
    await flush()

    expect(order).toEqual(['onDismissStart', 'haptic', 'onClose', 'performSignOut'])
    expect(mocks.performSignOut).toHaveBeenCalledTimes(1)
  })

  it('Given an account-deletion commit, should dismiss the surface and run the full teardown in the wheel’s exact order', async () => {
    const onClose = vi.fn(() => order.push('onClose'))
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(SettingsListView, {
          onClose,
          onDismissStart: mocks.onDismissStart,
          canvas: 'today',
          initialDetail: { kind: 'delete' },
        }),
      )
    })
    await flush()

    await act(async () => {
      ;(renderer!.root.findByType('Pressable' as never).props as { onPressIn: () => void })
        .onPressIn()
    })
    await flush()

    expect(order).toEqual([
      'haptic',
      'deleteMe',
      'onDismissStart',
      'haptic',
      'onClose',
      'clearQueryStore',
      'clearTodayEntryCache',
      'clearAllPersistedCaches',
      'clearMoonSignCache',
      'outboxClear',
      'clearUserCache',
      'resetFirstCheckinFlag',
      'resetTrialWelcomeFlag',
      'resetTrialEndingFlag',
      'clearAppleIdentity',
      'resetSessionGlimpse',
      'clearPendingOnboardingMood',
      'clearPendingEmailConfirmation',
      'clearNotifySession',
      'clearTokens',
      'authSetGuest',
    ])
  })

  it('Given the list phase (no initial detail), the list stage layer should take touches and the detail layer should not', async () => {
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(SettingsListView, { onClose: vi.fn(), canvas: 'today' }),
      )
    })
    await flush()

    const layers = renderer!.root.findAllByType('AnimatedView' as never).slice(1, 3)
    const [listLayer, detailLayer] = [layers[0]!, layers[1]!]

    expect((listLayer.props as { pointerEvents: string }).pointerEvents).toBe('auto')
    expect((detailLayer.props as { pointerEvents: string }).pointerEvents).toBe('none')
  })

  it('Given the detail phase (an initial detail route), the detail stage layer should take touches and the list layer should not — the invisible-but-tappable regression', async () => {
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(SettingsListView, {
          onClose: vi.fn(),
          canvas: 'today',
          initialDetail: { kind: 'signout' },
        }),
      )
    })
    await flush()

    const layers = renderer!.root.findAllByType('AnimatedView' as never).slice(1, 3)
    const [listLayer, detailLayer] = [layers[0]!, layers[1]!]

    expect((listLayer.props as { pointerEvents: string }).pointerEvents).toBe('none')
    expect((detailLayer.props as { pointerEvents: string }).pointerEvents).toBe('auto')
  })
})


describe('astrology detail root navigation', () => {
  it.each(['visible', 'android'] as const)('returns children to Astrology before dismissing using %s back', async (back) => {
    const onClose = vi.fn()
    let tree!: TestRenderer.ReactTestRenderer
    act(() => { tree = TestRenderer.create(createElement(SettingsListView, {
      onClose, canvas: 'notice', initialDetail: { kind: 'astrology-toggle' }, detailIsRoot: true,
    })) })
    await flush()
    const detail = () => tree.root.findByType('Stub' as never)
    for (const kind of ['birth-date', 'birth-time', 'birth-place', 'birth-remove'] as const) {
      act(() => detail().props.ctx.onOpenDetail({ kind }))
      expect(detail().props.label).toBe(kind)
      expect(detail().props.ctx.detailIsRoot).toBe(false)
      act(() => { if (back === 'visible') detail().props.ctx.onBack(); else mocks.hardwareBack?.() })
      expect(detail().props.label).toBe('astrology-toggle')
      expect(onClose).not.toHaveBeenCalled()
    }
    act(() => { if (back === 'visible') detail().props.ctx.onBack(); else mocks.hardwareBack?.() })
    await flush()
    expect(onClose).toHaveBeenCalledOnce()
    act(() => tree.unmount())
  })
})
