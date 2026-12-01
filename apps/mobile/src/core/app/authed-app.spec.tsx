import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useState, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { LEGAL_DOCUMENTS_VERSION } from '@tides/models'

vi.hoisted(() => {
  ;(globalThis as unknown as { __DEV__: boolean }).__DEV__ = false
})

const mocks = vi.hoisted(() => ({
  accountId: 'user-1',
  backHandlers: [] as Array<() => boolean>,
  premium: {
    current: {
      paywallEnabled: true,
      isTrialOnly: false,
      isPremium: false,
      trialLapsed: true,
      hasStoreEntitlement: false,
    },
  },
  legalNotice: {
    current: { visible: false, onDismiss: () => {} },
  },
  legalNoticeLive: { current: false },
  legalNoticeBlocked: { current: null as boolean | null },
  recordLegalAck: vi.fn(),
  termsReadOnly: { current: false },
  termsDecision: {
    accept: vi.fn(async () => true),
    notNow: vi.fn(async () => true),
    accepting: false,
    failed: false,
  },
  userTerms: {
    current: { termsDeclinedAt: null as string | null, termsAcceptedVersion: null as string | null },
  },
  trialWelcome: { current: { visible: false, onClose: () => {} } },
  awarenessIntro: { current: { visible: false, close: () => {} } },
  awarenessIntroParams: { current: null as Record<string, unknown> | null },
  onboardedThisLaunch: { current: false },
  awarenessIntroAnswer: {
    granting: false,
    failed: false,
    turnOn: vi.fn(async () => {}),
    skip: vi.fn(),
  },
  hasTrialEndingShown: vi.fn(() => false),
  markTrialEndingShown: vi.fn(async () => {}),
  markFirstCheckinSaved: vi.fn(async () => {}),
  announceForAccessibility: vi.fn(),
  astrologyEnabled: false,
  carriesAstrology: true,
  held: false,
  todayEntry: null as { id: string; capturedAt: string; descriptor: string } | null,
}))

const passthrough =
  (name: string) =>
  ({ children }: { children?: ReactNode }) =>
    createElement(name, null, children)

const leaf = (name: string) => () => createElement(name)

vi.mock('react-native', () => ({
  View: ({ children }: { children?: ReactNode }) => createElement('View', null, children),
  StyleSheet: {
    create: (styles: unknown) => styles,
    absoluteFill: {},
    absoluteFillObject: {},
  },
  AccessibilityInfo: { announceForAccessibility: mocks.announceForAccessibility },
  Keyboard: { dismiss: () => {} },
  BackHandler: { addEventListener: (_event: string, handler: () => boolean) => {
    mocks.backHandlers.push(handler)
    return { remove: () => { mocks.backHandlers = mocks.backHandlers.filter((current) => current !== handler) } }
  } },
}))

vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: () => mocks.carriesAstrology,
}))

vi.mock('react-native-reanimated', () => {
  const decorated = { duration: () => decorated, easing: () => decorated }
  return {
    default: {
      View: ({ children }: { children?: ReactNode }) =>
        createElement('AnimatedView', null, children),
    },
    FadeIn: decorated,
    FadeOut: decorated,
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: async () => {},
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../modules/tides/components/entry-flow/day-surface/day-load-gate', () => ({
  DayLoadGate: ({ entry, children }: { entry: unknown; children: unknown }) => (entry ? children : null),
}))
vi.mock('../../modules/tides/components/day-page/day-page-skeleton', () => ({ DayPageSkeleton: () => null }))
vi.mock('../../modules/tides/components/dream-page/dream-page-skeleton', () => ({ DreamPageSkeleton: () => null }))

vi.mock('@tides/styleguide', async () => ({
  ...(await vi.importActual<typeof import('@tides/styleguide/src/opacity')>('@tides/styleguide/src/opacity')),
  ...(await vi.importActual<typeof import('@tides/styleguide/src/palette')>('@tides/styleguide/src/palette')),
  duration: { overlayFade: 200 },
  easing: { gentle: 'gentle', exit: 'exit' },
}))

vi.mock('./styles', () => ({
  stylesFor: () => ({
    canvas: {},
    content: {},
    tabBarWrap: {},
    androidBlurFallbackScrim: {},
  }),
}))

vi.mock('./shell-branch', () => ({ ShellBranch: passthrough('ShellBranch') }))

vi.mock('../../common/components', () => ({
  AmbientMotionProvider: ({ covered, children }: { covered: boolean; children?: ReactNode }) =>
    createElement('AmbientMotionProvider', { covered }, children),
  AtmosphereBackground: passthrough('AtmosphereBackground'),
  LegalNoticeModal: (props: Record<string, unknown>) =>
    createElement('LegalNoticeModal', props),
  TabBar: (props: Record<string, unknown>) => createElement('TabBar', props),
  TabContentHost: passthrough('TabContentHost'),
  TrialEndingModal: (props: Record<string, unknown>) =>
    createElement('TrialEndingModal', props),
  TrialWelcomeModal: ({ visible, astrologyEnabled }: { visible: boolean; astrologyEnabled: boolean }) =>
    createElement('TrialWelcomeModal', { visible, astrologyEnabled }),
}))

vi.mock('../../modules/tides/paywall', () => ({
  PaywallHost: ({ open }: { open: boolean }) => createElement('PaywallHost', { open }),
}))

vi.mock('../../modules/language', () => ({ useTranslate: () => (id: string) => id }))

vi.mock('../../modules/tides/hooks/use-active-insights', () => ({
  useActiveInsights: () => ({ insights: [] }),
}))

vi.mock('../../modules/tides/hooks/use-weekly-horoscope', () => ({
  useWeeklyHoroscope: () => {},
}))

vi.mock('../../modules/notifications', () => ({
  NotifyPrefsProvider: passthrough('NotifyPrefsProvider'),
  NotifyRefresherHost: leaf('NotifyRefresherHost'),
  useNewInsightTrigger: () => {},
}))

vi.mock('../../modules/tides/tides.layout', () => ({
  MOOD_WORD_COLOR_IDX: [0, 1, 2, 3, 4],
  MOOD_WORD_KEYS: [],
  moodWordIndexFromDescriptor: () => null,
}))

vi.mock('../../modules/tides/views', () => ({
  EcosView: (props: Record<string, unknown>) => {
    const [offset, setOffset] = useState(0)
    return createElement('EcosView', { ...props, offset, onScroll: setOffset })
  },
  JourneyView: (props: Record<string, unknown>) => createElement('JourneyView', props),
}))

vi.mock('../../modules/tides/settings-list', () => ({
  SettingsListView: (props: Record<string, unknown>) => createElement('SettingsListView', props),
}))

vi.mock('../../modules/tides/questions', () => ({ QuestionsHost: (props: Record<string, unknown>) => createElement('QuestionsHost', props) }))

vi.mock('../../modules/tides/state/mood-selection-context', () => ({
  MoodSelectionProvider: passthrough('MoodSelectionProvider'),
}))

vi.mock('../../modules/tides/components/atmosphere-mood-tint', () => ({
  AtmosphereMoodTint: leaf('AtmosphereMoodTint'),
}))

vi.mock('../../modules/tides/you/components/you-screen-host', () => ({
  YouScreenHost: (props: Record<string, unknown>) => createElement('YouScreenHost', props),
}))

vi.mock('../../modules/tides/you/components/receding-shell', () => ({
  RecedingShell: passthrough('RecedingShell'),
}))

vi.mock('../../modules/tides/you', () => ({ hasNatalInputs: () => false }))

vi.mock('../../modules/tides/you/lib/has-natal-inputs', () => ({
  hasNatalInputs: () => false,
}))

vi.mock('../../modules/tides/hooks/use-today-entry', () => ({
  useTodayEntry: () => ({ data: mocks.todayEntry, isLoading: false, refetch: async () => {} }),
}))

vi.mock('../../modules/tides/lib/held-arrival', () => ({ markHeldReachedBySave: () => {} }))

vi.mock('../../modules/tides/lib/gathering-high-water', () => ({
  readGatheringFacts: () => ({ count: 0 }),
}))

vi.mock('../services/prefs', () => ({
  markFirstCheckinSaved: mocks.markFirstCheckinSaved,
  hasTrialEndingShown: mocks.hasTrialEndingShown,
  markTrialEndingShown: mocks.markTrialEndingShown,
  takeArrivalSafetyConcern: () => false,
  takeArrivalSupportOpen: () => false,
}))

vi.mock('../services/auth', () => ({
  useAppleRevocation: () => {},
  useAuth: () => ({
    status: 'authed',
    user: {
      id: mocks.accountId,
      name: 'Tiago',
      createdAt: '2026-08-01T00:00:00.000Z',
      onboardedAt: '2026-08-01T00:00:00.000Z',
      termsDeclinedAt: mocks.userTerms.current.termsDeclinedAt,
      termsAcceptedVersion: mocks.userTerms.current.termsAcceptedVersion,
      astrologyEnabled: mocks.astrologyEnabled,
      birthDate: '1989-07-03',
      birthTime: '04:15',
      birthPlace: 'Braga, Portugal',
      birthPlaceLat: 41.55,
      birthPlaceLng: -8.42,
      entryCount: 3,
      awarenessOfferable: true,
      awarenessIntroShown: false,
    },
  }),
}))

vi.mock('../services/purchases', () => ({ usePremium: () => mocks.premium.current }))

vi.mock('../../common/lib/blur-support', () => ({ supportsDimezisBlur: true }))

vi.mock('./today-mood-connector', () => ({
  TodayMoodConnector: (props: Record<string, unknown>) => createElement('TodayMoodConnector', props),
}))

vi.mock('./entry-flow-mood-connector', () => ({
  EntryFlowMoodConnector: (props: Record<string, unknown>) =>
    createElement('EntryFlowMoodConnector', props),
}))

vi.mock('./hooks/use-time-of-day-refresh', () => ({ useTimeOfDayRefresh: () => 'morning' }))
vi.mock('./hooks/use-outbox-sync', () => ({ useOutboxSync: () => {} }))
vi.mock('./hooks/use-stranded-pages-sweep', () => ({ useStrandedPagesSweep: () => {} }))
vi.mock('./hooks/use-trial-welcome-modal', () => ({
  useTrialWelcomeModal: () => mocks.trialWelcome.current,
}))
// The live branch reproduces the hook's own contract: dismissing only closes
// (the decision is recorded by Accept or Not now, never by a dismissal). The canned branch keeps the trial-ending tests
// driving visibility from the outside.
vi.mock('./hooks/use-legal-notice-modal', () => ({
  useLegalNoticeModal: ({ blocked }: { blocked: boolean }) => {
    const [dismissed, setDismissed] = useState(false)
    mocks.legalNoticeBlocked.current = blocked
    if (!mocks.legalNoticeLive.current) return mocks.legalNotice.current
    return {
      visible: !dismissed,
      onDismiss: () => {
        setDismissed(true)
      },
    }
  },
}))
vi.mock('../../modules/tides/awareness/components/awareness-intro-popup', () => ({
  AwarenessIntroPopup: (props: Record<string, unknown>) => createElement('AwarenessIntroPopup', props),
}))
vi.mock('../../modules/tides/awareness/hooks/use-awareness-intro-popup', () => ({
  useAwarenessIntroPopup: (params: Record<string, unknown>) => {
    mocks.awarenessIntroParams.current = params
    return mocks.awarenessIntro.current
  },
}))
vi.mock('../../modules/onboarding/lib/onboarding-shell-latch', () => ({
  wasOnboardingShellHeldThisLaunch: () => mocks.onboardedThisLaunch.current,
}))
vi.mock('../../modules/tides/awareness/hooks/use-awareness-intro-answer', () => ({
  useAwarenessIntroAnswer: () => mocks.awarenessIntroAnswer,
}))
vi.mock('./hooks/use-terms-decision', () => ({
  useTermsDecision: () => mocks.termsDecision,
}))
vi.mock('../services/legal-notice', () => ({
  isTermsReadOnly: () => mocks.termsReadOnly.current,
}))
vi.mock('./hooks/use-dial-ready-timeout', () => ({ useDialReadyTimeout: () => true }))
vi.mock('./hooks/use-latched-dial-ready', () => ({ useLatchedDialReady: () => true }))
vi.mock('./hooks/use-held-flip-guard', () => ({
  useHeldFlipGuard: () => ({ held: mocks.held, releaseHeldDefer: () => {} }),
}))
vi.mock('./hooks/use-settings-canvas', () => ({ useSettingsCanvas: () => 'today' }))
vi.mock('./hooks/use-deep-link', () => ({ useDeepLink: () => {} }))
vi.mock('./hooks/use-widget-sync', () => ({ useWidgetSync: () => {} }))
vi.mock('./hooks/use-you-availability-guard', () => ({ useYouAvailabilityGuard: () => {} }))

vi.mock('../../modules/tides/components/entry-flow/compose-flow/styles', () => ({ styles: { flow: {} } }))
vi.mock('../../modules/tides/components/entry-flow/hooks/use-entry-flow-motion', () => ({
  useEntryFlowMotion: (open: boolean) => ({ mounted: open, openProgress: { value: 1 } }),
}))
vi.mock('../../modules/tides/components/entry-flow/composer-surface', () => ({ ComposerSurface: passthrough('ComposerSurface') }))
vi.mock('../../modules/tides/components/entry-flow/composer-surface/hooks/use-surface-fade', () => ({ useSurfaceFade: () => ({}) }))
vi.mock('../../modules/tides/components/entry-flow/day-surface/day-load-failed', () => ({ DayLoadFailed: (props: Record<string, unknown>) => createElement('DayLoadFailed', props) }))
vi.mock('../../modules/tides/components/entry-flow/day-surface/day-missing', () => ({ DayMissing: (props: Record<string, unknown>) => createElement('DayMissing', props) }))
vi.mock('../../modules/tides/components/day-page/hooks/use-day-entry-state', () => ({ useDayEntryState: ({ entryId }: { entryId: string }) => ({ entry: { id: entryId, reflection: 'words' }, status: 'ready' }) }))
vi.mock('../../modules/tides/views/Sky.view', () => ({ SkyView: (props: Record<string, unknown>) => createElement('SkyView', props) }))
vi.mock('../../modules/tides/components/weekly-letter-page', () => ({ WeeklyLetterPage: (props: Record<string, unknown>) => createElement('WeeklyLetterPage', props) }))
vi.mock('../../modules/tides/components/day-page', () => ({
  DayPage: (props: Record<string, unknown>) => createElement('DayPage', props),
  useDayEntry: ({ entryId }: { entryId: string }) => ({ id: entryId, reflection: 'words' }),
}))
vi.mock('../../modules/tides/components/day-page/hooks/use-day-reading', () => ({ useDayReading: () => ({ reading: { kind: 'none' }, settled: true }) }))
vi.mock('../../modules/tides/components/day-page/hooks/use-day-extras', () => ({ useDayExtras: () => ({ extras: null, isLoading: false }) }))
vi.mock('../../modules/tides/components/entry-flow/reply-face', () => ({ ReplyFace: leaf('ReplyFace') }))
vi.mock('../../modules/tides/components/entry-flow/reply-face/hooks/use-reply-send', () => ({ useReplySend: () => ({ draft: null, actions: { cancel: () => {} } }) }))
vi.mock('../../modules/tides/components/entry-flow/day-surface/label-surface', () => ({ LabelSurface: (props: Record<string, unknown>) => createElement('LabelSurface', props) }))
vi.mock('../../modules/tides/components/day-page/night-slot', () => ({ NightSlot: (props: Record<string, unknown>) => createElement('NightSlot', props) }))
vi.mock('../../modules/tides/components/dream-page', () => ({ DreamPage: (props: Record<string, unknown>) => createElement('DreamPage', props) }))
vi.mock('../../modules/tides/components/dream-composer', () => ({ DreamComposer: (props: Record<string, unknown>) => createElement('DreamComposer', props) }))
vi.mock('../../modules/tides/components/surface-top-bar', () => ({ SurfaceTopBar: (props: Record<string, unknown>) => createElement('SurfaceTopBar', props) }))

const { AuthedApp } = await import('./authed-app')

const TRIAL_ENDING_SETTLE_MS = 1600

const findOnly = (
  renderer: TestRenderer.ReactTestRenderer,
  hostName: string,
): Record<string, unknown> => {
  const nodes = renderer.root.findAllByType(hostName as never)
  expect(nodes, `expected exactly one <${hostName}> in the shell`).toHaveLength(1)
  return nodes[0]!.props as Record<string, unknown>
}

const trialEndingProps = (renderer: TestRenderer.ReactTestRenderer) =>
  findOnly(renderer, 'TrialEndingModal')

const paywallIsOpen = (renderer: TestRenderer.ReactTestRenderer) =>
  findOnly(renderer, 'PaywallHost').open

const backdropIsCovered = (renderer: TestRenderer.ReactTestRenderer) =>
  findOnly(renderer, 'AmbientMotionProvider').covered

const legalNoticeProps = (renderer: TestRenderer.ReactTestRenderer) =>
  findOnly(renderer, 'LegalNoticeModal')

const entryFlowProps = (renderer: TestRenderer.ReactTestRenderer) =>
  findOnly(renderer, 'EntryFlowMoodConnector')

const renderShell = () => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(AuthedApp, { criticalHydrationDone: true }),
    )
  })
  return renderer
}

const settle = () => {
  act(() => {
    vi.advanceTimersByTime(TRIAL_ENDING_SETTLE_MS)
  })
}

const press = (handler: unknown) => {
  expect(typeof handler).toBe('function')
  act(() => {
    ;(handler as () => void)()
  })
}

const resetShellMocks = () => {
  mocks.accountId = 'user-1'
  mocks.astrologyEnabled = false
  mocks.carriesAstrology = true
  mocks.held = false
  mocks.todayEntry = null
  mocks.markFirstCheckinSaved.mockClear()
  mocks.hasTrialEndingShown.mockReset().mockReturnValue(false)
  mocks.markTrialEndingShown.mockClear()
  mocks.announceForAccessibility.mockClear()
  mocks.recordLegalAck.mockClear()
  mocks.premium.current = {
    paywallEnabled: true,
    isTrialOnly: false,
    isPremium: false,
    trialLapsed: true,
    hasStoreEntitlement: false,
  }
  mocks.legalNotice.current = {
    visible: false,
    onDismiss: () => {},
  }
  mocks.legalNoticeLive.current = false
  mocks.termsReadOnly.current = false
  mocks.userTerms.current = { termsDeclinedAt: null, termsAcceptedVersion: null }
  mocks.termsDecision.accept.mockClear()
  mocks.termsDecision.notNow.mockClear()
  mocks.termsDecision.accepting = false
  mocks.termsDecision.failed = false
  mocks.legalNoticeBlocked.current = null
  mocks.trialWelcome.current = { visible: false, onClose: () => {} }
  mocks.awarenessIntro.current = { visible: false, close: () => {} }
  mocks.awarenessIntroParams.current = null
  mocks.onboardedThisLaunch.current = false
  mocks.awarenessIntroAnswer.granting = false
  mocks.awarenessIntroAnswer.failed = false
  mocks.awarenessIntroAnswer.turnOn.mockClear()
  mocks.awarenessIntroAnswer.skip.mockClear()
}

describe('[AuthedApp] trial-welcome layer', () => {
  beforeEach(resetShellMocks)

  it.each([false, true])('passes effective astrology %s to the trial welcome', (enabled) => {
    mocks.astrologyEnabled = enabled
    const renderer = renderShell()
    expect(findOnly(renderer, 'TrialWelcomeModal').astrologyEnabled).toBe(enabled)
  })

  it('Given a platform without astrology, should pass astrology off even for a layer-on user', () => {
    mocks.astrologyEnabled = true
    mocks.carriesAstrology = false
    const renderer = renderShell()
    expect(findOnly(renderer, 'TrialWelcomeModal').astrologyEnabled).toBe(false)
  })
})

describe('[AuthedApp] trial-ending seam', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    resetShellMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the moment has arrived, should open the paywall from the plans branch', () => {
    const renderer = renderShell()
    expect(trialEndingProps(renderer).visible).toBe(false)
    expect(paywallIsOpen(renderer)).toBe(false)

    settle()
    expect(trialEndingProps(renderer).visible).toBe(true)

    press(trialEndingProps(renderer).onSeePlans)

    expect(paywallIsOpen(renderer)).toBe(true)
    expect(trialEndingProps(renderer).visible).toBe(false)
  })

  it('Given paywallEnabled is false, the plans branch handler should never open the paywall even if pressed directly', () => {
    mocks.premium.current = {
      paywallEnabled: false,
      isTrialOnly: false,
      isPremium: false,
      trialLapsed: true,
      hasStoreEntitlement: false,
    }
    const renderer = renderShell()

    settle()
    // eligibility itself already depends on paywallEnabled, so the moment
    // never becomes visible here — this asserts the handler wired to
    // onSeePlans is defensively gated too, not only the visibility check.
    expect(trialEndingProps(renderer).visible).toBe(false)

    press(trialEndingProps(renderer).onSeePlans)

    expect(paywallIsOpen(renderer)).toBe(false)
  })

  it('Given the moment has arrived, should close and open nothing from the stay branch', () => {
    const renderer = renderShell()

    settle()
    expect(trialEndingProps(renderer).visible).toBe(true)

    press(trialEndingProps(renderer).onStay)

    expect(paywallIsOpen(renderer)).toBe(false)
    expect(trialEndingProps(renderer).visible).toBe(false)
  })

  it('Given the moment is visible, should hold the ambient backdrop covered until it is spent', () => {
    const renderer = renderShell()
    expect(backdropIsCovered(renderer)).toBe(false)

    settle()
    expect(backdropIsCovered(renderer)).toBe(true)

    press(trialEndingProps(renderer).onStay)

    expect(backdropIsCovered(renderer)).toBe(false)
  })

  it('Given the backdrop is covered, should take the haze floor off the tab bar with it', () => {
    const renderer = renderShell()
    expect(findOnly(renderer, 'TabBar').covered).toBe(false)

    settle()
    expect(findOnly(renderer, 'TabBar').covered).toBe(true)

    press(trialEndingProps(renderer).onStay)

    expect(findOnly(renderer, 'TabBar').covered).toBe(false)
  })

  it('Given the legal notice is up, should wait rather than land over it', () => {
    mocks.legalNotice.current = {
      visible: true,
      onDismiss: () => {},
    }
    const renderer = renderShell()

    settle()
    expect(trialEndingProps(renderer).visible).toBe(false)

    mocks.legalNotice.current = {
      visible: false,
      onDismiss: () => {},
    }
    act(() => {
      renderer.update(createElement(AuthedApp, { criticalHydrationDone: true }))
    })
    settle()

    expect(trialEndingProps(renderer).visible).toBe(true)
  })
})

describe('[AuthedApp] legal-notice acknowledgement seam', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    resetShellMocks()
    mocks.legalNoticeLive.current = true
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given an account holding birth data, should tell the notice so', () => {
    const renderer = renderShell()

    expect(legalNoticeProps(renderer).holdsBirthData).toBe(true)
  })

  it('Given the notice is up, should close it on a dismissal and record nothing', () => {
    const renderer = renderShell()
    expect(legalNoticeProps(renderer).visible).toBe(true)

    press(legalNoticeProps(renderer).onDismiss)

    expect(legalNoticeProps(renderer).visible).toBe(false)
    expect(mocks.recordLegalAck).not.toHaveBeenCalled()
    expect(mocks.termsDecision.accept).not.toHaveBeenCalled()
    expect(mocks.termsDecision.notNow).not.toHaveBeenCalled()
  })

  it('Given the decision hook, should hand the sheet its accept, Not now, loading and failure state', () => {
    mocks.termsDecision.accepting = true
    mocks.termsDecision.failed = true
    const props = legalNoticeProps(renderShell())

    expect(props.onAccept).toBe(mocks.termsDecision.accept)
    expect(props.onNotNow).toBe(mocks.termsDecision.notNow)
    expect(props.accepting).toBe(true)
    expect(props.decisionFailed).toBe(true)
  })

  it('Given an account that never declined, should have Not now run the haze', () => {
    expect(legalNoticeProps(renderShell()).showsDeclineHaze).toBe(true)
  })

  it('Given an account that already declined, should close plainly on a second Not now', () => {
    mocks.userTerms.current = {
      termsDeclinedAt: '2026-10-01T00:00:00.000Z',
      termsAcceptedVersion: null,
    }

    expect(legalNoticeProps(renderShell()).showsDeclineHaze).toBe(false)
  })
})

describe('[AuthedApp] read-only entry guard', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    resetShellMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given an account that is not read-only, should open the entry flow when the dial asks', () => {
    const renderer = renderShell()

    press(findOnly(renderer, 'TodayMoodConnector').onOpenEntry)

    expect(entryFlowProps(renderer).open).toBe(true)
  })

  it('carries the hold attachment through the entry connector, then clears it for a plain hold', () => {
    const renderer = renderShell()
    const resuming = { threadId: 't1', label: 'las actas', sourceEntryId: 'source-1' }
    act(() => { (findOnly(renderer, 'TodayMoodConnector').onOpenEntry as (thread: typeof resuming) => void)(resuming) })
    expect(entryFlowProps(renderer)).toMatchObject({ open: true, resuming })
    press(entryFlowProps(renderer).onClose)
    press(findOnly(renderer, 'TodayMoodConnector').onOpenEntry)
    expect(entryFlowProps(renderer)).toMatchObject({ open: true, resuming: null })
  })

  it('Given a read-only account, should keep the entry flow closed even when asked to open', () => {
    mocks.termsReadOnly.current = true
    const renderer = renderShell()

    press(findOnly(renderer, 'TodayMoodConnector').onOpenEntry)

    expect(entryFlowProps(renderer).open).toBe(false)
  })
})

describe('[AuthedApp] the day page', () => {
  const TODAY_ENTRY = { id: 'entry-1', capturedAt: new Date().toISOString(), descriptor: 'calm' }

  beforeEach(() => {
    vi.useFakeTimers()
    resetShellMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("Given today's reading is opened, should open the entry surface on that entry's day page", () => {
    mocks.held = true
    mocks.todayEntry = TODAY_ENTRY
    const renderer = renderShell()

    press(findOnly(renderer, 'TodayMoodConnector').onOpenDay)

    expect(entryFlowProps(renderer)).toMatchObject({ open: true, dayEntryId: 'entry-1' })
    expect(backdropIsCovered(renderer)).toBe(true)
  })

  it('Given the day page closes, should clear the route and close the surface', () => {
    mocks.held = true
    mocks.todayEntry = TODAY_ENTRY
    const renderer = renderShell()
    press(findOnly(renderer, 'TodayMoodConnector').onOpenDay)

    press(entryFlowProps(renderer).onClose)

    expect(entryFlowProps(renderer)).toMatchObject({ open: false, dayEntryId: null })
  })

  it('Given an entry still waiting to sync, should not offer a day page that cannot load', () => {
    mocks.held = true
    mocks.todayEntry = { ...TODAY_ENTRY, id: 'pending:1' }

    expect(findOnly(renderShell(), 'TodayMoodConnector').onOpenDay).toBeUndefined()
  })

  it('Given a save lands, should keep the surface open so it can become the day page', () => {
    const renderer = renderShell()
    press(findOnly(renderer, 'TodayMoodConnector').onOpenEntry)

    act(() => {
      ;(entryFlowProps(renderer).onSave as (entry: unknown) => void)(TODAY_ENTRY)
    })

    expect(entryFlowProps(renderer).open).toBe(true)
    expect(mocks.markFirstCheckinSaved).toHaveBeenCalledTimes(1)
  })

  it("Given today's entry already existed on the server, should close the surface", () => {
    const renderer = renderShell()
    press(findOnly(renderer, 'TodayMoodConnector').onOpenEntry)

    act(() => {
      ;(entryFlowProps(renderer).onSave as (entry: unknown) => void)(null)
    })

    expect(entryFlowProps(renderer).open).toBe(false)
  })

  it('Given a read-only account, should tell the surface so the day page offers no writing', () => {
    mocks.termsReadOnly.current = true

    expect(entryFlowProps(renderShell()).readOnly).toBe(true)
  })
})

describe('[AuthedApp] safety-concern seam', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    resetShellMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a concern was raised with every sheet closed, should keep the trial-ending moment away', () => {
    const renderer = renderShell()

    press(entryFlowProps(renderer).onSafetyConcern)
    settle()

    expect(trialEndingProps(renderer).visible).toBe(false)
  })

  it('Given no concern was raised, should let the trial-ending moment arrive', () => {
    const renderer = renderShell()

    settle()

    expect(trialEndingProps(renderer).visible).toBe(true)
  })

  it('Given a concern was raised with every sheet closed, should hold the legal notice back', () => {
    const renderer = renderShell()
    expect(mocks.legalNoticeBlocked.current).toBe(false)

    press(entryFlowProps(renderer).onSafetyConcern)

    expect(mocks.legalNoticeBlocked.current).toBe(true)
  })
})

describe('[AuthedApp] awareness intro', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    resetShellMocks()
    mocks.premium.current = { ...mocks.premium.current, trialLapsed: false }
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a returning account with the Terms accepted, should hand the popup hook the account facts', () => {
    mocks.userTerms.current = { termsDeclinedAt: null, termsAcceptedVersion: LEGAL_DOCUMENTS_VERSION }
    renderShell()

    expect(mocks.awarenessIntroParams.current).toMatchObject({
      hydrated: true,
      onboarded: true,
      hasCheckedIn: true,
      onboardedThisLaunch: false,
      offerable: true,
      introShown: false,
      termsCurrent: true,
      readOnly: false,
      legalSheetVisible: false,
      blocked: false,
    })
  })

  it('Given onboarding finished in this launch, should tell the popup hook so the arrival keeps the moment', () => {
    mocks.onboardedThisLaunch.current = true
    renderShell()

    expect(mocks.awarenessIntroParams.current).toMatchObject({ onboardedThisLaunch: true })
  })

  it('Given the Terms are not accepted, should say so', () => {
    renderShell()

    expect(mocks.awarenessIntroParams.current).toMatchObject({ termsCurrent: false })
  })

  it('Given the Terms are declined, should say read-only', () => {
    mocks.termsReadOnly.current = true
    renderShell()

    expect(mocks.awarenessIntroParams.current).toMatchObject({ readOnly: true })
  })

  it('Given the legal sheet is open, should say so', () => {
    mocks.legalNotice.current = { visible: true, onDismiss: () => {} }
    renderShell()

    expect(mocks.awarenessIntroParams.current).toMatchObject({ legalSheetVisible: true })
  })

  it('Given a concern was raised with every sheet closed, should yield', () => {
    const renderer = renderShell()

    press(entryFlowProps(renderer).onSafetyConcern)

    expect(mocks.awarenessIntroParams.current).toMatchObject({ blocked: true })
  })

  it('Given a trial ending is pending, should yield to it', () => {
    mocks.premium.current = { ...mocks.premium.current, trialLapsed: true }
    renderShell()

    expect(mocks.awarenessIntroParams.current).toMatchObject({ blocked: true })
  })

  it('Given the popup is visible, should keep the trial-ending moment away', () => {
    mocks.premium.current = { ...mocks.premium.current, trialLapsed: true }
    mocks.awarenessIntro.current = { visible: true, close: () => {} }
    const renderer = renderShell()

    settle()

    expect(trialEndingProps(renderer).visible).toBe(false)
  })

  it('Given the popup answers, should forward turn-on and skip to it', () => {
    mocks.awarenessIntro.current = { visible: true, close: () => {} }
    const props = findOnly(renderShell(), 'AwarenessIntroPopup')

    expect(props.visible).toBe(true)
    press(props.onTurnOn)
    press(props.onSkip)
    expect(mocks.awarenessIntroAnswer.turnOn).toHaveBeenCalledTimes(1)
    expect(mocks.awarenessIntroAnswer.skip).toHaveBeenCalledTimes(1)
  })
})

describe('[AuthedApp] birthday greeting', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 6, 3, 12))
    resetShellMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const todayGreeting = (renderer: TestRenderer.ReactTestRenderer) =>
    findOnly(renderer, 'TodayMoodConnector').greeting

  it('Given astrology is carried and it is the birthday, should greet the birthday', () => {
    expect(todayGreeting(renderShell())).toBe('greeting.birthday.named')
  })

  it('Given astrology is not carried and a stored birth date matches today, should greet with the time of day', () => {
    mocks.carriesAstrology = false

    expect(todayGreeting(renderShell())).toBe('greeting.morning')
  })
})


describe('[AuthedApp] Ecos routes without a NavigationContainer', () => {
  let renderer: TestRenderer.ReactTestRenderer
  beforeEach(() => {
    resetShellMocks()
    mocks.premium.current.paywallEnabled = false
    mocks.backHandlers = []
    renderer = renderShell()
    act(() => { (findOnly(renderer, 'TabBar').onChange as (tab: string) => void)('notice') })
  })
  afterEach(() => { act(() => renderer.unmount()) })

  const hardwareBack = () => {
    let handled = false
    act(() => {
      handled = [...mocks.backHandlers].reverse().some((handler) => handler())
    })
    return handled
  }

  it('keeps Ecos mounted and its scroll offset through label → day → back → Ecos', () => {
    const ecos = renderer.root.findByType('EcosView' as never)
    act(() => ecos.props.onScroll(420))
    act(() => ecos.props.onOpenLabel({ labelId: 'label-1' }))
    expect(findOnly(renderer, 'LabelSurface').labelId).toBe('label-1')
    act(() => { (findOnly(renderer, 'LabelSurface').onOpenDay as (id: string) => void)('day-1') })
    expect(findOnly(renderer, 'DayPage').entry).toMatchObject({ id: 'day-1' })
    press(findOnly(renderer, 'DayPage').onClose)
    expect(findOnly(renderer, 'LabelSurface').labelId).toBe('label-1')
    press(findOnly(renderer, 'LabelSurface').onBack)
    expect(renderer.root.findByType('EcosView' as never)).toBe(ecos)
    expect(ecos.props.offset).toBe(420)
    expect(findOnly(renderer, 'TabBar').value).toBe('notice')
    expect(mocks.backHandlers).toHaveLength(0)
  })

  it('opens the sky and letter and returns to Ecos', () => {
    press(findOnly(renderer, 'EcosView').onOpenSky)
    expect(findOnly(renderer, 'SkyView').onOpenPaywall).toBeUndefined()
    press(findOnly(renderer, 'SkyView').onBack)
    expect(renderer.root.findAllByType('SkyView' as never)).toHaveLength(0)
    const weekly = { id: 'weekly-1', title: 'This week', body: 'Letter' }
    act(() => { (findOnly(renderer, 'EcosView').onOpenLetter as (value: unknown) => void)(weekly) })
    expect(findOnly(renderer, 'WeeklyLetterPage').weekly).toBe(weekly)
    press(findOnly(renderer, 'WeeklyLetterPage').onBack)
    expect(renderer.root.findAllByType('WeeklyLetterPage' as never)).toHaveLength(0)
    expect(findOnly(renderer, 'TabBar').value).toBe('notice')
  })

  it('gives Ecos no day door of its own and sends the care state to its first box', () => {
    const ecos = findOnly(renderer, 'EcosView')
    expect(ecos.onOpenDay).toBeUndefined()
    expect(ecos.supportActive).toBe(false)
  })

  it('opens a day from Ecos through a theme page and closes back to Ecos', () => {
    act(() => { (findOnly(renderer, 'EcosView').onOpenLabel as (label: unknown) => void)({ labelId: 'label-1' }) })
    act(() => { (findOnly(renderer, 'LabelSurface').onOpenDay as (id: string) => void)('day-2') })
    expect(findOnly(renderer, 'DayPage')).toMatchObject({ entry: { id: 'day-2' }, origin: 'reopened' })
    press(findOnly(renderer, 'DayPage').onClose)
    press(findOnly(renderer, 'LabelSurface').onBack)
    expect(renderer.root.findAllByType('DayPage' as never)).toHaveLength(0)
    expect(findOnly(renderer, 'TabBar').value).toBe('notice')
  })

  it('consumes Android back while a page is open and lets the app handle it at the root', () => {
    expect(hardwareBack()).toBe(false)
    act(() => { (findOnly(renderer, 'EcosView').onOpenLabel as (label: unknown) => void)({ labelId: 'label-1' }) })
    act(() => { (findOnly(renderer, 'LabelSurface').onOpenDay as (id: string) => void)('day-1') })
    expect(hardwareBack()).toBe(true)
    expect(findOnly(renderer, 'LabelSurface').labelId).toBe('label-1')
    expect(hardwareBack()).toBe(true)
    expect(hardwareBack()).toBe(false)
  })

  it('Given a thread taken up from Ecos, should open the composer carrying it', () => {
    const resuming = { threadId: 't1', label: 'las actas', sourceEntryId: 'source-1' }
    act(() => { (findOnly(renderer, 'EcosView').onResumeThread as (thread: typeof resuming) => void)(resuming) })
    expect(entryFlowProps(renderer)).toMatchObject({ open: true, resuming })
  })

  it('opens astrology as a root detail and returns to the same Ecos offset', () => {
    act(() => { (findOnly(renderer, 'EcosView').onScroll as (offset: number) => void)(280) })
    press(findOnly(renderer, 'EcosView').onOpenAstrologySettings)
    expect(findOnly(renderer, 'SettingsListView')).toMatchObject({
      initialDetail: { kind: 'astrology-toggle' }, detailIsRoot: true,
    })
    press(findOnly(renderer, 'SettingsListView').onClose)
    expect(findOnly(renderer, 'EcosView').offset).toBe(280)
    expect(findOnly(renderer, 'TabBar').value).toBe('notice')
  })

  it('keeps You under settings, then clears those routes on account switch', () => {
    act(() => { (findOnly(renderer, 'TabBar').onChange as (tab: string) => void)('today') })
    press(findOnly(renderer, 'TodayMoodConnector').onOpenYou)
    expect(findOnly(renderer, 'YouScreenHost').open).toBe(true)
    press(findOnly(renderer, 'YouScreenHost').onOpenSettings)
    expect(findOnly(renderer, 'YouScreenHost').receded).toBe(true)
    press(findOnly(renderer, 'SettingsListView').onClose)
    expect(findOnly(renderer, 'YouScreenHost')).toMatchObject({ open: true, receded: false })
    expect(findOnly(renderer, 'YouScreenHost').onOpenQuestions).toBeUndefined()
    mocks.accountId = 'user-2'
    act(() => renderer.update(createElement(AuthedApp, { criticalHydrationDone: true })))
    expect(findOnly(renderer, 'YouScreenHost').open).toBe(false)
    expect(findOnly(renderer, 'QuestionsHost').open).toBe(false)
  })

  it('clears pages and direct settings when the account changes', () => {
    press(findOnly(renderer, 'EcosView').onOpenSky)
    press(findOnly(renderer, 'EcosView').onOpenAstrologySettings)
    press(findOnly(renderer, 'YouScreenHost').onOpenSettings)
    mocks.accountId = 'user-2'
    act(() => renderer.update(createElement(AuthedApp, { criticalHydrationDone: true })))
    expect(renderer.root.findAllByType('SkyView' as never)).toHaveLength(0)
    expect(renderer.root.findAllByType('SettingsListView' as never)).toHaveLength(0)
    expect(findOnly(renderer, 'YouScreenHost').open).toBe(false)
    expect(findOnly(renderer, 'QuestionsHost').open).toBe(false)
    expect(entryFlowProps(renderer).open).toBe(false)
    expect(mocks.backHandlers).toHaveLength(0)
    expect(findOnly(renderer, 'TabBar').value).toBe('today')
  })
})

describe('[AuthedApp] Diario routes without a NavigationContainer', () => {
  let renderer: TestRenderer.ReactTestRenderer
  beforeEach(() => {
    resetShellMocks()
    mocks.premium.current.paywallEnabled = false
    mocks.backHandlers = []
    renderer = renderShell()
    act(() => { (findOnly(renderer, 'TabBar').onChange as (tab: string) => void)('journey') })
  })
  afterEach(() => { act(() => renderer.unmount()) })

  const call = (name: string, prop: string, ...args: unknown[]) =>
    act(() => { (findOnly(renderer, name)[prop] as (...values: unknown[]) => void)(...args) })

  it('walks Diario, dream, day and back to the same Diario', () => {
    const diary = renderer.root.findByType('JourneyView' as never)
    call('JourneyView', 'onOpenDream', 'dream-1')
    expect(findOnly(renderer, 'DreamPage').dreamId).toBe('dream-1')
    call('DreamPage', 'onOpenDay', 'day-7')
    expect(findOnly(renderer, 'DayPage').entry).toMatchObject({ id: 'day-7' })
    press(findOnly(renderer, 'DayPage').onClose)
    expect(findOnly(renderer, 'DreamPage').dreamId).toBe('dream-1')
    press(findOnly(renderer, 'DreamPage').onBack)
    expect(renderer.root.findByType('JourneyView' as never)).toBe(diary)
    expect(findOnly(renderer, 'TabBar').value).toBe('journey')
  })

  it('opens a day from the Diario, follows its night slot to the dream and returns to the day', () => {
    call('JourneyView', 'onOpenDay', 'day-3')
    const slot = findOnly(renderer, 'DayPage').nightSlot as { props: { onOpenDream: (id: string) => void } }
    act(() => slot.props.onOpenDream('dream-3'))
    expect(findOnly(renderer, 'DreamPage').dreamId).toBe('dream-3')
    press(findOnly(renderer, 'DreamPage').onBack)
    expect(findOnly(renderer, 'DayPage').entry).toMatchObject({ id: 'day-3' })
  })

  it('blocks the night-band dream door after terms are declined', () => {
    mocks.termsReadOnly.current = true
    act(() => renderer.update(createElement(AuthedApp, { criticalHydrationDone: true })))
    call('JourneyView', 'onComposeDream', '2026-10-29')
    expect(renderer.root.findAllByType('DreamComposer' as never)).toHaveLength(0)
  })

  it('composes from the door, then pops to the Diario and asks it to focus that night', () => {
    expect(findOnly(renderer, 'JourneyView').focusNightDayKey).toBeNull()
    call('JourneyView', 'onComposeDream', '2026-10-29')
    expect(findOnly(renderer, 'DreamComposer')).toMatchObject({ nightDayKey: '2026-10-29', existing: null })
    expect(findOnly(renderer, 'JourneyView').active).toBe(false)
    call('DreamComposer', 'onSaved', { id: 'd1', localDayKey: '2026-10-29' })
    expect(renderer.root.findAllByType('DreamComposer' as never)).toHaveLength(0)
    expect(findOnly(renderer, 'JourneyView')).toMatchObject({ focusNightDayKey: '2026-10-29', active: true })
    call('JourneyView', 'onNightFocused')
    expect(findOnly(renderer, 'JourneyView').focusNightDayKey).toBeNull()
  })

  it('leaves Android back to the composer itself while it is open', () => {
    call('JourneyView', 'onComposeDream', '2026-10-29')
    expect(mocks.backHandlers).toHaveLength(0)
  })

  it('clears every Diario page when the account changes', () => {
    call('JourneyView', 'onOpenDream', 'dream-1')
    call('DreamPage', 'onOpenDay', 'day-7')
    mocks.accountId = 'user-2'
    act(() => renderer.update(createElement(AuthedApp, { criticalHydrationDone: true })))
    expect(renderer.root.findAllByType('DreamPage' as never)).toHaveLength(0)
    expect(renderer.root.findAllByType('DayPage' as never)).toHaveLength(0)
    expect(mocks.backHandlers).toHaveLength(0)
  })

  it('never offers the Today screen a route to a dream', () => {
    act(() => { (findOnly(renderer, 'TabBar').onChange as (tab: string) => void)('today') })
    const today = findOnly(renderer, 'TodayMoodConnector')
    expect(Object.keys(today).filter((name) => /dream/i.test(name))).toEqual([])
  })
})
