import { useMemo } from 'react'
import { ScrollView, View } from 'react-native'
import Animated, { LinearTransition } from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { duration, easing, ecoBottomReserve, spacing } from '@tides/styleguide'
import { ScrollEdgeMask, SectionHeader, TitleRow } from '@tides/ui'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { SkyCanvas } from '../../../common/components'
import { useReduceMotion } from '../../../common/hooks/use-reduce-motion'
import { useAuth } from '../../../core/services/auth'
import { AvatarButton } from '../components/avatar-button'
import { useLanguage, useTranslate } from '../../language'
import { selectEchoesImpression } from '../awareness/lib/select-echoes-impression'
import { useAwarenessView } from '../awareness/hooks/use-awareness-view'
import { EcosState } from '../echoes/ecos-states'
import { useEchoesOverview } from '../echoes/hooks/use-echoes-overview'
import { useOpenThreads } from '../echoes/hooks/use-open-threads'
import { LetterBox } from '../echoes/letter-box'
import { NoticedBox } from '../echoes/noticed-box'
import { PatternsBox } from '../echoes/patterns-box'
import { selectPatternRows } from '../echoes/lib/select-pattern-row'
import { selectTalked } from '../echoes/lib/select-talked'
import { SkySlot } from '../echoes/sky-slot'
import { StillOpenBox } from '../echoes/still-open-box'
import { ThemesSlot } from '../echoes/themes-slot'
import { useActiveInsights } from '../hooks/use-active-insights'
import { useWeeklyReflection } from '../hooks/use-insight-poller'
import { ecosEnterChoreography } from '../lib/ecos-enter-choreography'
import { type ResumingThread } from '../lib/resuming-thread'
import { statusBarEdgeBand } from '../lib/scroll-edge-bands'
import { useEchoesScroll } from './hooks/use-echoes-scroll'
import { ecosStyles } from './Ecos.view.styles'

const MAX_PATTERNS = 2

export type EcosViewProps = {
  active?: boolean
  supportActive?: boolean
  onOpenLabel: (label: Models.LabelSummary) => void
  onOpenSky: () => void
  onOpenLetter: (weekly: Models.InsightItem) => void
  onOpenAstrologySettings: () => void
  onOpenReadingSettings: () => void
  onResumeThread: (thread: ResumingThread) => void
  onOpenYou?: () => void
  userName?: string
}

export const EcosView = ({
  active = true,
  supportActive = false,
  onOpenLabel,
  onOpenSky,
  onOpenLetter,
  onOpenAstrologySettings,
  onOpenReadingSettings,
  onResumeThread,
  onOpenYou,
  userName = '',
}: EcosViewProps) => {
  const t = useTranslate()
  const { language } = useLanguage()
  const { user } = useAuth()
  const reduceMotion = useReduceMotion()
  const insets = useSafeAreaInsets()
  const { scrollY, timeOfDay, handleScroll } = useEchoesScroll()
  const { overview, isLoading: overviewLoading, isError: overviewError, refetch: refetchOverview } = useEchoesOverview(active)
  const { threads, isError: threadsError, refetch: refetchThreads } = useOpenThreads(active)
  const { view } = useAwarenessView()
  const { insights } = useActiveInsights(true)
  const { weekly } = useWeeklyReflection(true)
  const patterns = selectPatternRows(insights).slice(0, MAX_PATTERNS)
  const { titleEntering, sectionEntering } = useMemo(
    () => ecosEnterChoreography({ reduceMotion }),
    [reduceMotion],
  )
  const settleLayout = useMemo(
    () => (reduceMotion ? undefined : LinearTransition.duration(duration.gentle).easing(easing.gentle)),
    [reduceMotion],
  )
  const motion = (slot: number) => ({
    entering: sectionEntering(slot),
    ...(settleLayout === undefined ? {} : { layout: settleLayout }),
  })

  const firstLoad = overview === null && overviewLoading
  const failed = overview === null && overviewError
  const talked = overview === null ? null : selectTalked(overview, t, language)
  const hasLetter = weekly !== null && weekly.body.trim().length > 0
  const empty = overview !== null
    && !hasLetter
    && talked !== null && talked.themes.length === 0 && talked.groups.length === 0
    && (threads !== null || threadsError)
    && (threads?.items.length ?? 0) === 0
    && selectEchoesImpression(view) === null
    && patterns.length === 0

  const retry = (): void => {
    void refetchOverview()
    void refetchThreads()
  }

  return (
    <View style={ecosStyles.root}>
      <SkyCanvas scrollY={scrollY} timeOfDay={timeOfDay} reduceMotion={reduceMotion} showStars={false} />
      <ScrollEdgeMask {...statusBarEdgeBand(insets.top)} scrollY={scrollY} everyScheme>
        <ScrollView
          onScroll={handleScroll}
          scrollEventThrottle={64}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            ecosStyles.content,
            { paddingTop: insets.top + spacing[7], paddingBottom: ecoBottomReserve(insets.bottom) },
          ]}
        >
          <Animated.View style={ecosStyles.header} entering={titleEntering}>
            <TitleRow
              trailing={
                onOpenYou ? (
                  <AvatarButton
                    name={userName}
                    onPress={onOpenYou}
                    accessibilityLabel={t('you.avatar.a11y')}
                  />
                ) : undefined
              }
            >
              <SectionHeader level="page" title={t('nav.notice')} sub={t('echoes.sub')} />
            </TitleRow>
          </Animated.View>
          <View style={ecosStyles.sections}>
            <NoticedBox view={view} supportActive={supportActive} {...motion(0)} />
            {empty ? (
              <EcosState kind="empty" readingsOff={user?.aiReflectionsEnabled === false} onOpenReadingSettings={onOpenReadingSettings} />
            ) : (
              <>
                <LetterBox weekly={weekly} onOpen={onOpenLetter} {...motion(1)} />
                <ThemesSlot
                  overview={overview}
                  isFirstLoad={firstLoad}
                  hasFailed={failed}
                  firstDay={user?.entryCount === 1}
                  onOpenLabel={onOpenLabel}
                  onRetry={retry}
                  {...motion(2)}
                />
                <StillOpenBox items={threads?.items ?? []} onResume={onResumeThread} active={active} {...motion(3)} />
                <PatternsBox findings={patterns} {...motion(4)} />
              </>
            )}
            <SkySlot
              patternPresent={patterns.length > 0}
              onOpenSky={onOpenSky}
              onOpenAstrologySettings={onOpenAstrologySettings}
              {...motion(5)}
            />
          </View>
        </ScrollView>
      </ScrollEdgeMask>
    </View>
  )
}
