import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.hoisted(() => {
  ;(globalThis as unknown as { __DEV__: boolean }).__DEV__ = false
})

const platform = vi.hoisted(() => ({ OS: 'android' }))

const mocks = vi.hoisted(() => {
  const makeCache = () => ({
    hydrate: vi.fn(async () => {}),
    read: vi.fn(() => null),
    seedQuery: vi.fn(),
    clear: vi.fn(),
  })
  return {
    auth: {
      current: {
        status: 'authed',
        user: {
          id: 'user-1',
          onboardedAt: '2026-08-01T00:00:00.000Z',
          astrologyEnabled: true,
          birthDate: '1990-01-01',
          birthTime: '12:00',
          birthPlace: 'Barcelona, Spain',
          birthPlaceLat: 41.38,
          birthPlaceLng: 2.17,
        },
      } as {
        status: string
        profileFresh?: boolean
        user: Record<string, unknown> | null
      },
    },
    fontsReady: { current: true },
    hydrateTodayEntryCache: vi.fn(async () => {}),
    readTodayEntryCache: vi.fn((): unknown => null),
    getLocalDayRange: vi.fn(() => ({ from: 'DAY_FROM', to: 'DAY_TO' })),
    completeFirstOpen: vi.fn(),
    outboxHydrate: vi.fn(async () => {}),
    primeFirstCheckinFlag: vi.fn(async () => {}),
    primeTrialWelcomeFlag: vi.fn(async () => {}),
    primeTrialEndingFlag: vi.fn(async () => {}),
    hydrateGatheringHighWater: vi.fn(async () => {}),
    recordGatheringHighWater: vi.fn(),
    setQueryData: vi.fn(),
    setPersistedCacheUserId: vi.fn(),
    purgeLegacyPersistedCaches: vi.fn(async () => {}),
    getPersistedCacheLocale: vi.fn(() => 'es'),
    moodEntriesKey: vi.fn((userId: string) => ['mood-entries', userId]),
    bootstrapAuth: vi.fn(async () => {}),
    configureGoogleSignIn: vi.fn(),
    hydrateProfile: vi.fn(async () => {}),
    clearAstrologyLayerResidue: vi.fn(),
    journeyCache: makeCache(),
    activeInsightsCache: makeCache(),
    currentInsightCache: makeCache(),
    weeklyReflectionCache: makeCache(),
    weeklyHoroscopeCache: makeCache(),
    lightReflectionCache: makeCache(),
    skyEchoCache: makeCache(),
    dailyBeatsCache: makeCache(),
    placeLabelCache: makeCache(),
    memoryThreadCache: makeCache(),
  }
})

const HYDRATED_CACHES = [
  'journeyCache',
  'activeInsightsCache',
  'currentInsightCache',
  'weeklyReflectionCache',
  'weeklyHoroscopeCache',
  'lightReflectionCache',
  'skyEchoCache',
  'dailyBeatsCache',
  'placeLabelCache',
  'memoryThreadCache',
] as const

const passthrough = (name: string) => ({ children }: { children?: ReactNode }) =>
  createElement(name, null, children)

vi.mock('react-native', () => ({
  View: ({ children }: { children?: ReactNode }) => createElement('View', null, children),
  StyleSheet: { create: (styles: unknown) => styles, absoluteFill: {} },
  Platform: platform,
  AppState: {
    currentState: 'active',
    addEventListener: () => ({ remove: () => {} }),
  },
}))

vi.mock('react-native-gesture-handler', () => ({
  GestureHandlerRootView: passthrough('GestureHandlerRootView'),
}))

// Mirrors the library: children render only once insets are known. The native
// onInsetsChange event never fires here, exactly as on the device that blanked.
vi.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({
    children,
    initialMetrics,
  }: {
    children?: ReactNode
    initialMetrics?: unknown
  }) => (initialMetrics ? createElement('SafeAreaProvider', null, children) : null),
  initialWindowMetrics: {
    frame: { x: 0, y: 0, width: 440, height: 956 },
    insets: { top: 62, left: 0, right: 0, bottom: 34 },
  },
}))

vi.mock('../../common/components', () => ({ HazeProvider: passthrough('HazeProvider') }))

vi.mock('../../common/hooks/useAppFonts', () => ({
  useAppFonts: () => ({ ready: mocks.fontsReady.current }),
}))

vi.mock('../../modules/language', () => ({ LanguageProvider: passthrough('LanguageProvider') }))

vi.mock('@tides/react-kit', () => ({ setQueryData: mocks.setQueryData }))

vi.mock('../../modules/tides/hooks/use-local-day-range', () => ({
  getLocalDayRange: mocks.getLocalDayRange,
}))

vi.mock('../../modules/tides/hooks/use-today-entry-cache', () => ({
  hydrateTodayEntryCache: mocks.hydrateTodayEntryCache,
  readTodayEntryCache: mocks.readTodayEntryCache,
}))

vi.mock('../services/cache', () => ({
  journeyCache: mocks.journeyCache,
  activeInsightsCache: mocks.activeInsightsCache,
  currentInsightCache: mocks.currentInsightCache,
  weeklyReflectionCache: mocks.weeklyReflectionCache,
  weeklyHoroscopeCache: mocks.weeklyHoroscopeCache,
  lightReflectionCache: mocks.lightReflectionCache,
  skyEchoCache: mocks.skyEchoCache,
  dailyBeatsCache: mocks.dailyBeatsCache,
  placeLabelCache: mocks.placeLabelCache,
  memoryThreadCache: mocks.memoryThreadCache,
  getPersistedCacheLocale: mocks.getPersistedCacheLocale,
  setPersistedCacheUserId: mocks.setPersistedCacheUserId,
  purgeLegacyPersistedCaches: mocks.purgeLegacyPersistedCaches,
  hydrateAllPersistedCaches: async () => {
    await Promise.allSettled(HYDRATED_CACHES.map((name) => mocks[name].hydrate()))
  },
}))

vi.mock('../../modules/tides/hooks/journey-list-cache', () => ({
  moodEntriesKey: mocks.moodEntriesKey,
}))

vi.mock('../../modules/tides/you-edits/reset-astrology-layer-data', () => ({
  clearAstrologyLayerResidue: mocks.clearAstrologyLayerResidue,
}))

vi.mock('../../modules/tides/lib/gathering-high-water', () => ({
  hydrateGatheringHighWater: mocks.hydrateGatheringHighWater,
  recordGatheringHighWater: mocks.recordGatheringHighWater,
}))

vi.mock('../services/outbox', () => ({ outboxStore: { hydrate: mocks.outboxHydrate } }))

vi.mock('../services/prefs', () => ({
  primeFirstCheckinFlag: mocks.primeFirstCheckinFlag,
  primeTrialWelcomeFlag: mocks.primeTrialWelcomeFlag,
  primeTrialEndingFlag: mocks.primeTrialEndingFlag,
}))

vi.mock('../../modules/auth', () => ({ LoginView: () => createElement('LoginView') }))

vi.mock('../../modules/onboarding/lib/first-entry-handoff', () => ({
  completeFirstOpen: mocks.completeFirstOpen,
}))

vi.mock('../services/auth', () => ({
  authStore: { getState: () => ({ user: mocks.auth.current.user }) },
  bootstrapAuth: mocks.bootstrapAuth,
  configureGoogleSignIn: mocks.configureGoogleSignIn,
  hydrateProfile: mocks.hydrateProfile,
  useAuth: () => mocks.auth.current,
}))

vi.mock('../services/purchases', () => ({ PremiumProvider: passthrough('PremiumProvider') }))

vi.mock('./styles', () => ({ stylesFor: () => ({ root: {}, canvas: {} }) }))

vi.mock('@tides/ui/theme', () => ({ useTheme: () => ({ scheme: 'dark' }) }))

vi.mock('./shell-branch', () => ({ ShellBranch: passthrough('ShellBranch') }))
vi.mock('./ios-ai-permission-gate', () => ({ IosAiPermissionGate: passthrough('IosAiPermissionGate') }))

vi.mock('./boot-waiting-view', () => ({
  BootWaitingView: () => createElement('BootWaitingView'),
}))

vi.mock('./authed-app', () => ({
  AuthedApp: ({ criticalHydrationDone }: { criticalHydrationDone: boolean }) =>
    createElement('AuthedApp', { criticalHydrationDone }),
}))

vi.mock('./hooks/use-widget-sign-out-clear', () => ({ useWidgetSignOutClear: () => {} }))

vi.mock('./hooks/use-guest-widget-sync', () => ({ useGuestWidgetSync: () => {} }))
vi.mock('./hooks/use-voice-recordings-purge', () => ({ useVoiceRecordingsPurge: () => {} }))

const { App } = await import('./App')

const ALL_CACHES = HYDRATED_CACHES

const FIRST_CHAIN_CALLS = [
  'hydrateTodayEntryCache',
  'outboxHydrate',
  'primeFirstCheckinFlag',
  'primeTrialWelcomeFlag',
  'primeTrialEndingFlag',
] as const

const renderApp = async () => {
  let renderer!: TestRenderer.ReactTestRenderer
  await act(async () => {
    renderer = TestRenderer.create(createElement(App))
  })
  await act(async () => {})
  return renderer
}

const findAuthedApp = (renderer: TestRenderer.ReactTestRenderer) =>
  renderer.root.findAllByType('AuthedApp' as never)

describe('[App]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    platform.OS = 'android'
    mocks.fontsReady.current = true
    mocks.auth.current = {
      status: 'authed',
      user: {
        id: 'user-1',
        onboardedAt: '2026-08-01T00:00:00.000Z',
        astrologyEnabled: true,
        birthDate: '1990-01-01',
        birthTime: '12:00',
        birthPlace: 'Barcelona, Spain',
        birthPlaceLat: 41.38,
        birthPlaceLng: 2.17,
      },
    }
    mocks.getLocalDayRange.mockReturnValue({ from: 'DAY_FROM', to: 'DAY_TO' })
    mocks.readTodayEntryCache.mockReturnValue(null)
    mocks.getPersistedCacheLocale.mockReturnValue('es')
    mocks.moodEntriesKey.mockImplementation((userId: string) => ['mood-entries', userId])
    for (const name of FIRST_CHAIN_CALLS) {
      mocks[name].mockResolvedValue(undefined)
    }
    mocks.hydrateGatheringHighWater.mockResolvedValue(undefined)
    mocks.recordGatheringHighWater.mockReset()
    for (const name of ALL_CACHES) {
      mocks[name].hydrate.mockResolvedValue(undefined)
      mocks[name].read.mockReturnValue(null)
    }
  })

  it('Given every hydration call resolves, should render past the gate into AuthedApp', async () => {
    const renderer = await renderApp()

    expect(findAuthedApp(renderer)).toHaveLength(1)
  })

  it('Given onboardedAt is null, should complete the first open and render AuthedApp with no wizard', async () => {
    mocks.auth.current = {
      status: 'authed',
      profileFresh: true,
      user: { id: 'user-1', onboardedAt: null },
    }

    const renderer = await renderApp()

    expect(mocks.completeFirstOpen).toHaveBeenCalledOnce()
    expect(findAuthedApp(renderer)).toHaveLength(1)
  })

  it('Given onboardedAt is set, should not complete the first open', async () => {
    await renderApp()

    expect(mocks.completeFirstOpen).not.toHaveBeenCalled()
  })

  it.each(FIRST_CHAIN_CALLS)(
    'Given %s rejects, should still flip todayCacheReady and render past the gate',
    async (failing) => {
      mocks[failing].mockRejectedValue(new Error('storage unavailable'))

      const renderer = await renderApp()

      expect(findAuthedApp(renderer)).toHaveLength(1)
    },
  )

  it('Given every first-chain call rejects at once, should still render past the gate', async () => {
    for (const name of FIRST_CHAIN_CALLS) {
      mocks[name].mockRejectedValue(new Error('storage unavailable'))
    }

    const renderer = await renderApp()

    expect(findAuthedApp(renderer)).toHaveLength(1)
  })

  it.each(ALL_CACHES)(
    'Given %s.hydrate rejects, should still flip criticalHydrationDone',
    async (failing) => {
      mocks[failing].hydrate.mockRejectedValue(new Error('corrupt cache entry'))

      const renderer = await renderApp()

      const [authedApp] = findAuthedApp(renderer)
      expect(authedApp?.props.criticalHydrationDone).toBe(true)
    },
  )

  it('Given hydrateGatheringHighWater rejects, should still flip criticalHydrationDone', async () => {
    mocks.hydrateGatheringHighWater.mockRejectedValue(new Error('corrupt high water'))

    const renderer = await renderApp()

    const [authedApp] = findAuthedApp(renderer)
    expect(authedApp?.props.criticalHydrationDone).toBe(true)
  })

  it('Given the today entry cache holds an entry, should seed the today query on the success path', async () => {
    const entry = { id: 'entry-1' }
    mocks.readTodayEntryCache.mockReturnValue(entry)

    await renderApp()

    expect(mocks.readTodayEntryCache).toHaveBeenCalledWith('DAY_FROM', 'user-1')
    expect(mocks.setQueryData).toHaveBeenCalledWith(
      ['mood-entries', 'today', 'DAY_FROM'],
      entry,
    )
  })

  it('Given no persisted today entry, should not seed the today query', async () => {
    mocks.readTodayEntryCache.mockReturnValue(null)

    await renderApp()

    expect(mocks.setQueryData).not.toHaveBeenCalled()
  })

  it('Given the success path, should seed every persisted cache with its locale-scoped key', async () => {
    await renderApp()

    expect(mocks.setPersistedCacheUserId).toHaveBeenCalledWith('user-1')
    expect(mocks.recordGatheringHighWater).toHaveBeenCalledWith([])
    expect(mocks.journeyCache.seedQuery).toHaveBeenCalledWith(['mood-entries', 'user-1'])
    expect(mocks.activeInsightsCache.seedQuery).toHaveBeenCalledWith([
      'insights',
      'active',
      'user-1',
      'es',
    ])
    expect(mocks.currentInsightCache.seedQuery).toHaveBeenCalledWith([
      'insight',
      'current',
      'user-1',
      'es',
    ])
    expect(mocks.weeklyReflectionCache.seedQuery).toHaveBeenCalledWith([
      'insight',
      'current',
      'weekly',
      'user-1',
      'es',
    ])
    expect(mocks.weeklyHoroscopeCache.seedQuery).toHaveBeenCalledWith([
      'insight',
      'current',
      'horoscope',
      'user-1',
      'es',
    ])
  })

  it('Given iOS, should seed the persisted weekly letter like on every platform', async () => {
    platform.OS = 'ios'

    await renderApp()

    expect(mocks.weeklyReflectionCache.clear).not.toHaveBeenCalled()
    expect(mocks.weeklyReflectionCache.seedQuery).toHaveBeenCalledWith([
      'insight', 'current', 'weekly', 'user-1', 'es',
    ])
    expect(mocks.currentInsightCache.clear).not.toHaveBeenCalled()
  })

  it('Given the success path, should record the gathering high water before seeding the journey query', async () => {
    await renderApp()

    const recordedAt = mocks.recordGatheringHighWater.mock.invocationCallOrder[0]!
    const seededAt = mocks.journeyCache.seedQuery.mock.invocationCallOrder[0]!
    expect(recordedAt).toBeLessThan(seededAt)
  })

  it('Given the today seed throws, should still flip todayCacheReady and render past the gate', async () => {
    mocks.readTodayEntryCache.mockImplementation(() => {
      throw new Error('unreadable cache')
    })

    const renderer = await renderApp()

    expect(findAuthedApp(renderer)).toHaveLength(1)
  })

  it('Given the persisted cache seed throws, should still flip criticalHydrationDone', async () => {
    mocks.recordGatheringHighWater.mockImplementation(() => {
      throw new Error('unreadable high water')
    })

    const renderer = await renderApp()

    const [authedApp] = findAuthedApp(renderer)
    expect(authedApp?.props.criticalHydrationDone).toBe(true)
  })

  it('Given a rejected cache hydrate, should still seed the caches that did hydrate', async () => {
    mocks.journeyCache.hydrate.mockRejectedValue(new Error('corrupt cache entry'))

    await renderApp()

    expect(mocks.weeklyHoroscopeCache.seedQuery).toHaveBeenCalledWith([
      'insight',
      'current',
      'horoscope',
      'user-1',
      'es',
    ])
  })

  it('Given the astrology layer is off, should clear the residue after hydration and before seeding', async () => {
    mocks.auth.current = {
      status: 'authed',
      user: { id: 'user-1', onboardedAt: '2026-08-01T00:00:00.000Z', astrologyEnabled: false },
    }

    await renderApp()

    expect(mocks.clearAstrologyLayerResidue).toHaveBeenCalledWith(false)
    const hydratedAt = mocks.weeklyHoroscopeCache.hydrate.mock.invocationCallOrder[0]!
    const clearedAt = mocks.clearAstrologyLayerResidue.mock.invocationCallOrder[0]!
    const seededAt = mocks.weeklyHoroscopeCache.seedQuery.mock.invocationCallOrder[0]!
    expect(hydratedAt).toBeLessThan(clearedAt)
    expect(clearedAt).toBeLessThan(seededAt)
  })

  it('Given the astrology layer is on, should reconcile with the layer reported on', async () => {
    await renderApp()

    expect(mocks.clearAstrologyLayerResidue).toHaveBeenCalledWith(true)
  })

  it('Given a user payload with no astrologyEnabled, should reconcile with the layer off', async () => {
    mocks.auth.current = {
      status: 'authed',
      user: { id: 'user-1', onboardedAt: '2026-08-01T00:00:00.000Z' },
    }

    await renderApp()

    expect(mocks.clearAstrologyLayerResidue).toHaveBeenCalledWith(false)
  })
})
