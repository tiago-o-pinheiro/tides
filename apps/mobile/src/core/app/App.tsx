import { useEffect, useState, type ReactNode } from 'react'
import { Platform, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context'
import { AppState } from 'react-native'
import { HazeProvider } from '../../common/components'
import { useAppFonts } from '../../common/hooks/useAppFonts'
import { LanguageProvider } from '../../modules/language'
import { isPlatformFeatureAvailable } from '@tides/models'
import { setQueryData } from '@tides/react-kit'
import { astrologyOn } from '../../modules/tides/lib/astrology-on'
import { getLocalDayRange } from '../../modules/tides/hooks/use-local-day-range'
import {
  hydrateTodayEntryCache,
  readTodayEntryCache,
} from '../../modules/tides/hooks/use-today-entry-cache'
import {
  activeInsightsCache,
  currentInsightCache,
  weeklyReflectionCache,
  weeklyHoroscopeCache,
  getPersistedCacheLocale,
  setPersistedCacheUserId,
  purgeLegacyPersistedCaches,
  hydrateAllPersistedCaches,
  journeyCache,
} from '../services/cache'
import { moodEntriesKey } from '../../modules/tides/hooks/journey-list-cache'
import { clearAstrologyLayerResidue } from '../../modules/tides/you-edits/reset-astrology-layer-data'
import {
  hydrateGatheringHighWater,
  recordGatheringHighWater,
} from '../../modules/tides/lib/gathering-high-water'
import { outboxStore } from '../services/outbox'
import {
  primeFirstCheckinFlag,
  primeTrialEndingFlag,
  primeTrialWelcomeFlag,
} from '../services/prefs'
import { LoginView } from '../../modules/auth'
import {
  authStore,
  bootstrapAuth,
  configureGoogleSignIn,
  hydrateProfile,
  useAuth,
} from '../services/auth'
import { stylesFor } from './styles'
import { ShellBranch } from './shell-branch'
import { BootWaitingView } from './boot-waiting-view'
import { AuthedApp } from './authed-app'
import { FirstOpenLatch } from './first-open-latch'
import { useWidgetSignOutClear } from './hooks/use-widget-sign-out-clear'
import { useGuestWidgetSync } from './hooks/use-guest-widget-sync'
import { useVoiceRecordingsPurge } from './hooks/use-voice-recordings-purge'
import { IosAiPermissionGate } from './ios-ai-permission-gate'
import { useTheme } from '@tides/ui/theme'

export const App = () => {
  return (
    <LanguageProvider>
      <AppShell />
    </LanguageProvider>
  )
}

// SafeAreaProvider renders null — not its children — until the native
// onInsetsChange event arrives. On iOS that event can fail to fire for a
// provider instance, which blanks the whole app for as long as it runs.
// Seeding the insets synchronously means the tree never depends on it.
const SeededSafeAreaProvider = ({ children }: { children: ReactNode }) => (
  <SafeAreaProvider initialMetrics={initialWindowMetrics}>{children}</SafeAreaProvider>
)

const AppShell = () => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { ready } = useAppFonts()
  const auth = useAuth()
  useWidgetSignOutClear(auth.status)
  const preAuthWidgetSyncEnabled =
    auth.status === 'guest' ||
    (auth.status === 'authed' && auth.user !== null && auth.user.onboardedAt === null)
  useVoiceRecordingsPurge()
  useGuestWidgetSync(preAuthWidgetSyncEnabled)
  const [todayCacheReady, setTodayCacheReady] = useState(false)
  const [criticalHydrationDone, setCriticalHydrationDone] = useState(false)

  useEffect(() => {
    configureGoogleSignIn()
    void bootstrapAuth()
    void purgeLegacyPersistedCaches()
    void Promise.allSettled([
      hydrateTodayEntryCache(),
      outboxStore.hydrate(),
      primeFirstCheckinFlag(),
      primeTrialWelcomeFlag(),
      primeTrialEndingFlag(),
    ]).then(() => {
      try {
        const range = getLocalDayRange()
        const persisted = readTodayEntryCache(range.from, authStore.getState().user?.id ?? null)
        if (persisted) {
          setQueryData(['mood-entries', 'today', range.from], persisted)
        }
      } catch (error) {
        if (__DEV__) console.warn('[tides] today entry cache seed failed', error)
      } finally {
        setTodayCacheReady(true)
      }
    })
  }, [])

  useEffect(() => {
    const userId = auth.user?.id ?? null
    setPersistedCacheUserId(userId)
    if (userId === null) return
    let cancelled = false
    void Promise.allSettled([
      hydrateAllPersistedCaches(),
      hydrateGatheringHighWater(),
    ]).then(() => {
      if (cancelled) return
      try {
        recordGatheringHighWater(journeyCache.read() ?? [])
        const hydratedUser = authStore.getState().user
        clearAstrologyLayerResidue(
          astrologyOn(hydratedUser, isPlatformFeatureAvailable('astrology', Platform.OS)),
        )
        const seedLocale = getPersistedCacheLocale()
        journeyCache.seedQuery(moodEntriesKey(userId))
        activeInsightsCache.seedQuery(['insights', 'active', userId, seedLocale])
        currentInsightCache.seedQuery(['insight', 'current', userId, seedLocale])
        weeklyReflectionCache.seedQuery(['insight', 'current', 'weekly', userId, seedLocale])
        weeklyHoroscopeCache.seedQuery(['insight', 'current', 'horoscope', userId, seedLocale])
      } catch (error) {
        if (__DEV__) console.warn('[tides] persisted cache seed failed', error)
      } finally {
        setCriticalHydrationDone(true)
      }
    })
    return () => {
      cancelled = true
    }
  }, [auth.user?.id])

  useEffect(() => {
    if (auth.status !== 'authed-pending') return
    const retry = () => {
      if (AppState.currentState === 'active') void hydrateProfile()
    }
    const sub = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') void hydrateProfile()
    })
    const interval = setInterval(retry, 15 * 1000)
    return () => {
      sub.remove()
      clearInterval(interval)
    }
  }, [auth.status])

  if (!ready) {
    return <View style={styles.canvas} />
  }

  if (auth.status === 'loading' || auth.status === 'authed-pending' || !todayCacheReady) {
    return (
      <SeededSafeAreaProvider>
        <ShellBranch>
          <BootWaitingView authStatus={auth.status} />
        </ShellBranch>
      </SeededSafeAreaProvider>
    )
  }

  if (auth.status === 'guest') {
    return (
      <GestureHandlerRootView style={styles.root}>
        <SeededSafeAreaProvider>
          <HazeProvider>
            <ShellBranch>
              <LoginView />
            </ShellBranch>
          </HazeProvider>
        </SeededSafeAreaProvider>
      </GestureHandlerRootView>
    )
  }

  if (auth.user === null) {
    return (
      <SeededSafeAreaProvider>
        <ShellBranch>
          <BootWaitingView authStatus={auth.status} />
        </ShellBranch>
      </SeededSafeAreaProvider>
    )
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SeededSafeAreaProvider>
        <HazeProvider>
          <IosAiPermissionGate userId={auth.user.id}>
            <FirstOpenLatch onboardedAt={auth.user.onboardedAt} isServerFresh={auth.profileFresh}>
              <AuthedApp criticalHydrationDone={criticalHydrationDone} />
            </FirstOpenLatch>
          </IosAiPermissionGate>
        </HazeProvider>
      </SeededSafeAreaProvider>
    </GestureHandlerRootView>
  )
}
