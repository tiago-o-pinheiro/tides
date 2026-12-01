import { useCallback, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import * as Haptics from 'expo-haptics'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { type TimeOfDay } from '@tides/astro'
import type { TranslationKey } from '@tides/translations'
import { useTabState } from '../../common/state/useTabState'
import {
  AmbientMotionProvider,
  AtmosphereBackground,
  LegalNoticeModal,
  TabBar,
  TabContentHost,
  TrialEndingModal,
  TrialWelcomeModal,
} from '../../common/components'
import { useTranslate } from '../../modules/language'
import { useActiveInsights } from '../../modules/tides/hooks/use-active-insights'
import { useWeeklyHoroscope } from '../../modules/tides/hooks/use-weekly-horoscope'
import {
  NotifyPrefsProvider,
  NotifyRefresherHost,
  useNewInsightTrigger,
} from '../../modules/notifications'
import { MOOD_WORD_KEYS } from '../../modules/tides/tides.layout'
import { EcosView, JourneyView } from '../../modules/tides/views'
import {
  SettingsListView,
  type SettingsDetailRoute,
} from '../../modules/tides/settings-list'
import { PaywallHost } from '../../modules/tides/paywall'
import { QuestionsHost } from '../../modules/tides/questions'
import { MoodSelectionProvider } from '../../modules/tides/state/mood-selection-context'
import { AtmosphereMoodTint } from '../../modules/tides/components/atmosphere-mood-tint'
import { isSupportActive } from '../../modules/tides/you/lib/is-support-active'
import { YouScreenHost } from '../../modules/tides/you/components/you-screen-host'
import { RecedingShell } from '../../modules/tides/you/components/receding-shell'
import { hasNatalInputs } from '../../modules/tides/you'
import { useTodayEntry } from '../../modules/tides/hooks/use-today-entry'
import { readGatheringFacts } from '../../modules/tides/lib/gathering-high-water'
import { trimmedName } from '../../modules/tides/lib/trimmed-name'
import { type ResumingThread } from '../../modules/tides/lib/resuming-thread'
import { useAppleRevocation, useAuth } from '../services/auth'
import { usePremium } from '../services/purchases'
import { takeArrivalSafetyConcern, takeArrivalSupportOpen } from '../services/prefs'
import { supportsDimezisBlur } from '../../common/lib/blur-support'
import { isBirthdayToday } from './is-birthday-today'
import { isCapturedToday } from './is-captured-today'
import { resolveAvatarTarget } from './resolve-avatar-target'
import { resolveHasCheckIns } from './resolve-has-check-ins'
import { shouldOpenTodayFromDeepLink } from './resolve-deep-link-action'
import { stylesFor } from './styles'
import { ShellBranch } from './shell-branch'
import { TodayMoodConnector } from './today-mood-connector'
import { EntryFlowMoodConnector } from './entry-flow-mood-connector'
import { useTimeOfDayRefresh } from './hooks/use-time-of-day-refresh'
import { useOutboxSync } from './hooks/use-outbox-sync'
import { useStrandedPagesSweep } from './hooks/use-stranded-pages-sweep'
import { useTrialEndingModal } from './hooks/use-trial-ending-modal'
import { useTrialWelcomeModal } from './hooks/use-trial-welcome-modal'
import { useLegalNoticeModal } from './hooks/use-legal-notice-modal'
import { useTermsDecision } from './hooks/use-terms-decision'
import { AwarenessIntroPopup } from '../../modules/tides/awareness/components/awareness-intro-popup'
import { useAwarenessIntroAnswer } from '../../modules/tides/awareness/hooks/use-awareness-intro-answer'
import { useAwarenessIntroPopup } from '../../modules/tides/awareness/hooks/use-awareness-intro-popup'
import { wasOnboardingShellHeldThisLaunch } from '../../modules/onboarding/lib/onboarding-shell-latch'
import { LEGAL_NOTICE_VERSION } from '../constants/legal-notice'
import { isTermsReadOnly } from '../services/legal-notice'
import { useDialReadyTimeout } from './hooks/use-dial-ready-timeout'
import { useLatchedDialReady } from './hooks/use-latched-dial-ready'
import { useHeldFlipGuard } from './hooks/use-held-flip-guard'
import { useEntrySaveBeat } from './hooks/use-entry-save-beat'
import { useTabLabels } from './hooks/use-tab-labels'
import { heldMoodColorIdx } from './held-mood-color-idx'
import { useSettingsCanvas } from './hooks/use-settings-canvas'
import { useBackdropCoverage } from './hooks/use-backdrop-coverage'
import { useDeepLink } from './hooks/use-deep-link'
import { useWidgetSync } from './hooks/use-widget-sync'
import { useYouAvailabilityGuard } from './hooks/use-you-availability-guard'
import { useTheme } from '@tides/ui/theme'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { astrologyOn } from '../../modules/tides/lib/astrology-on'
import { holdsBirthData } from '../../modules/tides/lib/holds-birth-data'
import { useDaySurfaceStack } from '../../modules/tides/components/entry-flow/hooks/use-day-surface-stack'
import { RootSurface } from '../../modules/tides/components/entry-flow/day-surface/root-surface'

const GREETING_KEY: Record<TimeOfDay, TranslationKey> = {
  morning: 'greeting.morning',
  noon: 'greeting.afternoon',
  evening: 'greeting.evening',
  night: 'greeting.night',
}

const SUPPORT_INITIAL_DETAIL: SettingsDetailRoute = { kind: 'resources' }

type AuthedAppProps = {
  criticalHydrationDone: boolean
}

export const AuthedApp = (props: AuthedAppProps) => {
  const { user } = useAuth()
  return <AccountAuthedApp key={user?.id ?? 'signed-out'} {...props} />
}

const AccountAuthedApp = ({ criticalHydrationDone }: AuthedAppProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { user, status } = useAuth()
  const { paywallEnabled, isTrialOnly, isPremium, trialLapsed, hasStoreEntitlement } =
    usePremium()
  const { tab, setTab } = useTabState()
  const routes = useDaySurfaceStack({ origin: 'ecos' })
  const routeOpen = routes.pages.length > 0
  const [focusNightDayKey, setFocusNightDayKey] = useState<string | null>(null)
  const [entryOpen, setEntryOpen] = useState(false)
  const [resuming, setResuming] = useState<ResumingThread | null>(null)
  const [dayEntryId, setDayEntryId] = useState<string | null>(null)
  const entrySurfaceOpen = entryOpen || dayEntryId !== null
  const [youOpen, setYouOpen] = useState(false)
  const [questionsOpen, setQuestionsOpen] = useState(false)
  const [questionsIntro] = useState(true)
  const [settingsVisible, setSettingsVisible] = useState(false)
  const [settingsDetail, setSettingsDetail] = useState<SettingsDetailRoute | null>(null)
  const [supportOpen, setSupportOpen] = useState(() => takeArrivalSupportOpen())
  const [paywallOpen, setPaywallOpen] = useState(false)
  const [safetyConcern, setSafetyConcern] = useState(() => takeArrivalSafetyConcern())
  const [selectionActive, setSelectionActive] = useState(false)

  const timeOfDay = useTimeOfDayRefresh()
  useOutboxSync()
  useStrandedPagesSweep(criticalHydrationDone)
  useAppleRevocation()
  const blockedByOtherSheet =
    entrySurfaceOpen || routeOpen || youOpen || settingsVisible || supportOpen || paywallOpen
  const { visible: trialWelcomeVisible, onClose: handleCloseTrialWelcome } =
    useTrialWelcomeModal({
      criticalHydrationDone,
      isTrialOnly,
      paywallEnabled,
      blockedByOtherSheet,
    })

  // safetyConcern can be true while every sheet is closed: the entry raised a
  // concern and the support offer has not been opened yet. A person in distress
  // does not get a legal popup.
  const legalNotice = useLegalNoticeModal({
    criticalHydrationDone,
    account: user
      ? {
          id: user.id,
          createdAt: user.createdAt,
          onboardedAt: user.onboardedAt,
          termsAcceptedVersion: user.termsAcceptedVersion,
        }
      : null,
    blocked: blockedByOtherSheet || safetyConcern || trialWelcomeVisible,
  })

  const termsDecision = useTermsDecision(legalNotice.visible)
  const termsReadOnly = isTermsReadOnly(user)

  const userName = trimmedName(user?.name)
  const astrologyCarried = usePlatformFeature('astrology')
  const greeting = astrologyCarried && isBirthdayToday(user?.birthDate)
    ? userName
      ? t('greeting.birthday.named', { name: userName })
      : t('greeting.birthday')
    : t(GREETING_KEY[timeOfDay])
  const tabLabels = useTabLabels()
  const todayQuery = useTodayEntry()
  const todayEntry = todayQuery.data ?? null
  const heldRaw = isCapturedToday(todayEntry)
  const { held, releaseHeldDefer } = useHeldFlipGuard({
    heldRaw,
    selectionActive: selectionActive || entrySurfaceOpen,
  })
  const entrySaveBeat = useEntrySaveBeat({ held, releaseHeldDefer })
  const heldEntryId = held && todayEntry && !todayEntry.id.startsWith('pending:') ? todayEntry.id : null
  useWidgetSync({ todayEntry, held })
  useDeepLink((host) => {
    if (!shouldOpenTodayFromDeepLink(host, { authed: status === 'authed', entryOpen: entrySurfaceOpen })) return
    setTab('today')
  })

  const dialReadyTimedOut = useDialReadyTimeout()
  const dialReady = useLatchedDialReady(dialReadyTimedOut || (!todayQuery.isLoading && criticalHydrationDone))

  const astrologyEnabled = astrologyOn(user, astrologyCarried)
  const activeInsights = useActiveInsights(true)
  useNewInsightTrigger({
    insights: activeInsights.insights,
    enabled: true,
    astrologyEnabled,
    t,
  })
  useWeeklyHoroscope(criticalHydrationDone && isPremium && astrologyEnabled && hasNatalInputs(user))

  const handleOpenSettings = () => {
    setSettingsDetail(null)
    setSettingsVisible(true)
  }

  const handleOpenPaywall = () => {
    setPaywallOpen(true)
  }

  const handleClosePaywall = () => {
    setPaywallOpen(false)
  }

  const openPaywall = paywallEnabled ? handleOpenPaywall : undefined

  // The high-water record is a module read rather than reactive state; it lands
  // with `criticalHydrationDone`, whose flip re-renders this tree, and it only
  // ever rises, so the avatar's destination cannot regress mid-session.
  const hasCheckIns = resolveHasCheckIns(
    user,
    todayEntry !== null,
    readGatheringFacts().count,
  )

  const awarenessIntro = useAwarenessIntroPopup({
    hydrated: criticalHydrationDone,
    onboarded: user?.onboardedAt != null,
    hasCheckedIn: hasCheckIns,
    onboardedThisLaunch: wasOnboardingShellHeldThisLaunch(),
    offerable: user?.awarenessOfferable === true,
    introShown:
      user?.awarenessIntroShown === true ||
      (user?.awarenessConsent ?? 'never-chosen') !== 'never-chosen',
    termsCurrent: user?.termsAcceptedVersion === LEGAL_NOTICE_VERSION,
    readOnly: termsReadOnly,
    legalSheetVisible: legalNotice.visible,
    blocked:
      tab !== 'today' ||
      blockedByOtherSheet ||
      safetyConcern ||
      trialWelcomeVisible ||
      (paywallEnabled && trialLapsed),
  })
  const awarenessIntroAnswer = useAwarenessIntroAnswer({ onDone: awarenessIntro.close })

  const trialEnding = useTrialEndingModal({
    criticalHydrationDone,
    trialLapsed,
    paywallEnabled,
    hasStoreEntitlement,
    blocked:
      blockedByOtherSheet || safetyConcern || legalNotice.visible || awarenessIntro.visible,
    onOpenPaywall: openPaywall ?? (() => {}),
  })

  const handleOpenAvatar = () => {
    if (resolveAvatarTarget(user, astrologyEnabled, hasCheckIns) === 'you') {
      setYouOpen(true)
      return
    }
    handleOpenSettings()
  }

  const handleCloseYou = useCallback(() => setYouOpen(false), [])
  const handleCloseQuestions = useCallback(() => setQuestionsOpen(false), [])
  useYouAvailabilityGuard({
    youOpen,
    questionsOpen,
    user,
    astrologyEnabled,
    hasCheckIns,
    onDismiss: handleCloseYou,
  })

  const handleCloseSettings = () => {
    setSettingsVisible(false)
    setSettingsDetail(null)
  }

  const handleOpenSupport = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    setSupportOpen(true)
  }

  const handleCloseSupport = () => {
    setSupportOpen(false)
  }

  const moodColorIdx = heldMoodColorIdx(todayEntry, MOOD_WORD_KEYS.map((key) => t(key)))

  const closeEntrySurface = () => {
    setEntryOpen(false)
    setDayEntryId(null)
    entrySaveBeat.settle()
  }

  const settingsCanvas = useSettingsCanvas(tab, settingsVisible)

  const { covered, onSettingsDismissStart, onSupportDismissStart } =
    useBackdropCoverage({
      entryOpen: entrySurfaceOpen || routeOpen,
      youOpen,
      settingsVisible,
      supportOpen,
      paywallOpen,
      trialWelcomeVisible,
      trialEndingVisible: trialEnding.visible,
    })

  return (
    <ShellBranch>
      <MoodSelectionProvider>
        <NotifyPrefsProvider>
          <View style={styles.canvas}>
            <AmbientMotionProvider covered={covered}>
              <RecedingShell
                receded={youOpen || settingsVisible || supportOpen}
                dimOpacity={youOpen}
              >
                <AtmosphereBackground timeOfDay={timeOfDay} moodIdx={moodColorIdx}>
                  <AtmosphereMoodTint suppressed={held} />
                  <View
                    style={styles.content}
                    pointerEvents={routeOpen ? 'none' : 'auto'}
                    accessibilityElementsHidden={routeOpen}
                    importantForAccessibility={routeOpen ? 'no-hide-descendants' : 'auto'}
                  >
                    <TabContentHost tabKey={tab}>
                      {tab === 'today' ? (
                        <TodayMoodConnector
                          greeting={greeting}
                          held={held}
                          onSelectionActiveChange={setSelectionActive}
                          onOpenEntry={(thread) => {
                            setResuming(thread ?? null)
                            setSafetyConcern(false)
                            if (heldRaw && !held) releaseHeldDefer()
                            setEntryOpen(true)
                          }}
                          onEditEntry={
                            held && todayEntry
                              ? () => {
                                  setResuming(null)
                                  setSafetyConcern(false)
                                  setEntryOpen(true)
                                }
                              : undefined
                          }
                          heldDescriptor={held ? todayEntry?.descriptor : undefined}
                          heldMoodSlot={held ? (todayEntry?.moodSlot ?? null) : undefined}
                          todayEntryId={heldEntryId ?? undefined}
                          onOpenDay={heldEntryId ? () => setDayEntryId(heldEntryId) : undefined}
                          onOpenYou={handleOpenAvatar}
                          onOpenSupport={handleOpenSupport}
                          userName={userName}
                          promptTimeOfDay={timeOfDay}
                          safetyConcern={safetyConcern}
                          dialReady={dialReady}
                          dialLoadingText={t('today.dial.loading')}
                        />
                      ) : tab === 'journey' ? (
                        <JourneyView
                          active={!blockedByOtherSheet}
                          onOpenDay={(entryId) => routes.push.open('diary', { kind: 'day', entryId })}
                          onOpenDream={(dreamId) => routes.push.open('diary', { kind: 'dream', dreamId })}
                          onComposeDream={(nightDayKey) => {
                            if (!termsReadOnly) routes.push.open('diary', { kind: 'dream-compose', nightDayKey, dream: null })
                          }}
                          focusNightDayKey={focusNightDayKey}
                          onNightFocused={() => setFocusNightDayKey(null)}
                          onGoToday={() => setTab('today')}
                          onOpenYou={handleOpenAvatar}
                          userName={userName}
                          {...(openPaywall ? { onOpenPaywall: openPaywall } : {})}
                        />
                      ) : (
                        <EcosView
                          active={!blockedByOtherSheet}
                          supportActive={isSupportActive(safetyConcern, heldRaw, todayEntry)}
                          onOpenLabel={(label) => routes.push.open('ecos', { kind: 'label', labelId: label.labelId })}
                          onOpenSky={() => routes.push.open('ecos', { kind: 'sky' })}
                          onOpenLetter={(weekly) => routes.push.open('ecos', { kind: 'weekly', weekly })}
                          onOpenAstrologySettings={() => {
                            setSettingsDetail({ kind: 'astrology-toggle' })
                            setSettingsVisible(true)
                          }}
                          onOpenReadingSettings={() => {
                            setSettingsDetail({ kind: 'data-toggle', id: 'ai' })
                            setSettingsVisible(true)
                          }}
                          onResumeThread={(thread) => {
                            setResuming(thread)
                            setSafetyConcern(false)
                            if (heldRaw && !held) releaseHeldDefer()
                            setEntryOpen(true)
                          }}
                          onOpenYou={handleOpenAvatar}
                          userName={userName}
                        />
                      )}
                    </TabContentHost>
                  </View>

                  <View
                    style={styles.tabBarWrap}
                    pointerEvents={routeOpen ? 'none' : 'auto'}
                    accessibilityElementsHidden={routeOpen}
                    importantForAccessibility={routeOpen ? 'no-hide-descendants' : 'auto'}
                  >
                    <TabBar value={tab} onChange={setTab} labels={tabLabels} covered={covered} />
                  </View>
                </AtmosphereBackground>
                <RootSurface
                  stack={routes}
                  active={!settingsVisible && !supportOpen && !paywallOpen && !youOpen}
                  readOnly={termsReadOnly}
                  timeOfDay={timeOfDay}
                  onOpenSupport={handleOpenSupport}
                  onDreamSaved={(dream) => {
                    routes.back(true)
                    setFocusNightDayKey(dream.localDayKey)
                  }}
                  {...(openPaywall ? { onOpenPaywall: openPaywall } : {})}
                />
              </RecedingShell>
            </AmbientMotionProvider>

            {!supportsDimezisBlur && (settingsVisible || supportOpen) ? (
              <View pointerEvents="none" style={styles.androidBlurFallbackScrim} />
            ) : null}

            <NotifyRefresherHost t={t} />

            <EntryFlowMoodConnector
              open={(entryOpen && !termsReadOnly) || dayEntryId !== null}
              existing={held ? todayEntry : null}
              resuming={resuming}
              dayEntryId={dayEntryId}
              timeOfDay={timeOfDay}
              safetyConcern={safetyConcern}
              readOnly={termsReadOnly}
              onClose={closeEntrySurface}
              onSave={(entry) => {
                entrySaveBeat.noteSaved(entry)
                void todayQuery.refetch()
                if (entry === null) closeEntrySurface()
              }}
              onSafetyConcern={() => setSafetyConcern(true)}
              onOpenSupport={handleOpenSupport}
            />

            <YouScreenHost
              open={youOpen}
              onClose={handleCloseYou}
              onOpenSettings={handleOpenSettings}
              onOpenSupport={handleOpenSupport}
              supportActive={isSupportActive(safetyConcern, heldRaw, todayEntry)}
              timeOfDay={timeOfDay}
              receded={questionsOpen || settingsVisible || supportOpen || paywallOpen}
            />

            <QuestionsHost
              open={questionsOpen}
              showIntro={questionsIntro}
              onClose={handleCloseQuestions}
              timeOfDay={timeOfDay}
            />

            {settingsVisible ? (
              <SettingsListView
                onClose={handleCloseSettings}
                onDismissStart={onSettingsDismissStart}
                canvas={settingsCanvas}
                {...(settingsDetail ? { initialDetail: settingsDetail, detailIsRoot: true } : {})}
                {...(openPaywall ? { onOpenPaywall: openPaywall } : {})}
              />
            ) : null}

            {supportOpen ? (
              <Animated.View
                style={StyleSheet.absoluteFill}
                entering={FadeIn.duration(duration.overlayFade).easing(easing.gentle)}
                exiting={FadeOut.duration(duration.overlayFade).easing(easing.exit)}
              >
                <SettingsListView
                  onClose={handleCloseSupport}
                  onDismissStart={onSupportDismissStart}
                  canvas={tab}
                  initialDetail={SUPPORT_INITIAL_DETAIL}
                  detailIsRoot
                  {...(openPaywall ? { onOpenPaywall: openPaywall } : {})}
                />
              </Animated.View>
            ) : null}

            <PaywallHost open={paywallOpen} onClose={handleClosePaywall} />

            <TrialWelcomeModal
              visible={trialWelcomeVisible}
              onClose={handleCloseTrialWelcome}
              astrologyEnabled={astrologyEnabled}
            />

            <TrialEndingModal
              visible={trialEnding.visible}
              onSeePlans={trialEnding.onSeePlans}
              onStay={trialEnding.onStay}
            />

            <LegalNoticeModal
              visible={legalNotice.visible}
              holdsBirthData={holdsBirthData(user)}
              onDismiss={legalNotice.onDismiss}
              onAccept={termsDecision.accept}
              onNotNow={termsDecision.notNow}
              accepting={termsDecision.accepting}
              decisionFailed={termsDecision.failed}
              showsDeclineHaze={user?.termsDeclinedAt == null}
            />

            <AwarenessIntroPopup
              visible={awarenessIntro.visible}
              granting={awarenessIntroAnswer.granting}
              failed={awarenessIntroAnswer.failed}
              onTurnOn={awarenessIntroAnswer.turnOn}
              onSkip={awarenessIntroAnswer.skip}
            />
          </View>
        </NotifyPrefsProvider>
      </MoodSelectionProvider>
    </ShellBranch>
  )
}
