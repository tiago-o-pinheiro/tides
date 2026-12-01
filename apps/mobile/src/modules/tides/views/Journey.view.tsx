import { memo, useCallback, useMemo, useRef, type ReactElement } from 'react'
import {
  FlatList,
  type ListRenderItem,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Text,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ecoBottomReserve, sizes, spacing } from '@tides/styleguide'
import { ScrollEdgeMask, SectionHeader, TitleRow } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import Animated, { useSharedValue } from 'react-native-reanimated'
import { SkyCanvas } from '../../../common/components'
import { useReduceMotion } from '../../../common/hooks/use-reduce-motion'
import { useTimeOfDayRefresh } from '../../../core/app/hooks/use-time-of-day-refresh'
import { useTranslate } from '../../language'
import { AvatarButton } from '../components/avatar-button'
import { DayCard } from '../components/diary/day-card'
import { DiaryPageError } from '../components/diary/diary-page-error'
import { DiaryEmpty } from '../components/diary/diary-empty'
import { DreamIntro } from '../components/diary/dream-intro'
import { MonthHeader } from '../components/diary/month-header'
import { NightBand } from '../components/diary/night-band'
import { WeekHeader } from '../components/diary/week-header'
import { JourneyLoadingMore } from '../components/journey-loading-more'
import { type DiaryRow } from '../hooks/diary-rows'
import { useDiaryAnniversary } from '../hooks/use-diary-anniversary'
import { useDiaryEntries } from '../hooks/use-diary-entries'
import { useDiaryNights } from '../hooks/use-diary-nights'
import { useDiaryRows } from '../hooks/use-diary-rows'
import { useDiaryViewDeps } from '../hooks/use-diary-view-deps'
import { useEntranceWindow } from '../hooks/use-entrance-window'
import { useNightArrival } from '../hooks/use-night-arrival'
import {
  diaryEmptyEntering,
  diaryFadeEntering,
  diaryHeadingEntering,
  diaryRowEntering,
} from '../lib/diary-entering'
import { exitKeyframe } from '../lib/exit-keyframe'
import { statusBarEdgeBand } from '../lib/scroll-edge-bands'
import { stylesFor } from './Journey.view.styles'

const keyExtractor = (row: DiaryRow): string => row.key

const noop = (): void => {}

export type JourneyViewProps = {
  active?: boolean
  onOpenPaywall?: () => void
  onOpenDay?: (entryId: string) => void
  onOpenDream?: (dreamId: string) => void
  onComposeDream?: (nightDayKey: string) => void
  focusNightDayKey?: string | null
  onNightFocused?: () => void
  onGoToday?: () => void
  onOpenYou?: () => void
  userName?: string
}

const JourneyViewComponent = ({
  active = true,
  onOpenDay = noop,
  onOpenDream = noop,
  onComposeDream = noop,
  focusNightDayKey = null,
  onNightFocused,
  onGoToday = noop,
  onOpenYou,
  userName = '',
}: JourneyViewProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const insets = useSafeAreaInsets()
  const reduceMotion = useReduceMotion()
  const deps = useDiaryViewDeps()
  const { entries, isLoading, isError, paging } = useDiaryEntries(active)
  const { nights, hasMoreDreams, loadMoreDreams } = useDiaryNights({
    entries,
    diaryHasNextPage: paging.hasNextPage,
    ready: !isLoading,
    deps,
  })
  const anniversary = useDiaryAnniversary(entries, deps)
  const { rows, hasDays } = useDiaryRows({
    entries,
    nights,
    anniversary,
    deps,
  })
  const listRef = useRef<FlatList<DiaryRow>>(null)
  const { focusedNightDayKey, handleScrollToIndexFailed } = useNightArrival({
    rows,
    nightDayKey: focusNightDayKey,
    onArrived: onNightFocused,
    listRef,
  })

  const scrollY = useSharedValue(0)
  const timeOfDay = useTimeOfDayRefresh()
  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>): void => {
      scrollY.value = event.nativeEvent.contentOffset.y
    },
    [scrollY],
  )

  const firstWeekKey = rows.find((row) => row.kind === 'week')?.key ?? null

  const hasDreamNight = nights.some((night) => night.kind === 'dream')
  const entranceOpen = useEntranceWindow(hasDays || hasDreamNight)

  const renderRow = useMemo<ListRenderItem<DiaryRow>>(
    () =>
      ({ item, index }) => {
        const content = ((): ReactElement => {
          switch (item.kind) {
            case 'anniversary':
              return (
                <DayCard
                  day={item.anniversary.day}
                  variant="anniversary"
                  eyebrow={item.anniversary.eyebrow}
                  onOpen={onOpenDay}
                />
              )
            case 'month':
              return <MonthHeader monthIndex={item.monthIndex} year={item.year} afterCard={item.afterCard} />
            case 'week':
              return (
                <WeekHeader
                  bucket={item.bucket}
                  showRecap={item.key === firstWeekKey}
                  afterCard={item.afterCard}
                />
              )
            case 'day':
              return <DayCard day={item.day} onOpen={onOpenDay} />
            case 'night':
              return (
                <NightBand
                  night={item.night}
                  focused={focusedNightDayKey === item.night.dayKey}
                  onOpenDream={onOpenDream}
                  onComposeDream={onComposeDream}
                />
              )
          }
        })()
        const entering = diaryRowEntering({ index, entranceOpen, reduceMotion })
        return entering === undefined ? (
          <Animated.View>{content}</Animated.View>
        ) : (
          <Animated.View entering={entering}>{content}</Animated.View>
        )
      },
    [firstWeekKey, onOpenDay, onOpenDream, onComposeDream, focusedNightDayKey, entranceOpen, reduceMotion],
  )

  const showEmpty = !isLoading && !isError && !hasDays && !hasDreamNight
  const showError = isError && !hasDays
  const showLoading = isLoading && !hasDays && !isError

  const header = (
    <Animated.View
      entering={diaryHeadingEntering(reduceMotion)}
      style={[styles.headerBlock, { paddingTop: insets.top + spacing[7] }]}
    >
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
        <SectionHeader level="page" title={t('journey.heading')} sub={t('journey.sub')} />
      </TitleRow>
      <DreamIntro />
      {showError ? <DiaryPageError messageKey="journey.error" onRetry={paging.retryFirstPage} /> : null}
      {showLoading ? (
        <Animated.View
          entering={diaryFadeEntering(reduceMotion)}
          {...(reduceMotion ? {} : { exiting: exitKeyframe })}
        >
          <Text style={styles.softMessage} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
            {t('journey.loading')}
          </Text>
        </Animated.View>
      ) : null}
      {showEmpty ? (
        <Animated.View entering={diaryEmptyEntering(reduceMotion)}>
          <DiaryEmpty onGoToday={onGoToday} />
        </Animated.View>
      ) : null}
    </Animated.View>
  )

  const handleEndReached = useCallback(() => {
    if (paging.hasNextPage) paging.loadNextPage()
    else if (hasMoreDreams) loadMoreDreams()
  }, [paging, hasMoreDreams, loadMoreDreams])

  const footer = paging.isFetchingNextPage ? (
    <JourneyLoadingMore />
  ) : paging.nextPageFailed ? (
    <DiaryPageError onRetry={paging.retryNextPage} />
  ) : null

  return (
    <View style={styles.root}>
      <SkyCanvas scrollY={scrollY} timeOfDay={timeOfDay} reduceMotion={reduceMotion} showStars={false} />
      <ScrollEdgeMask {...statusBarEdgeBand(insets.top)} scrollY={scrollY} everyScheme>
        <FlatList
          ref={listRef}
          data={rows}
          renderItem={renderRow}
          keyExtractor={keyExtractor}
          ListHeaderComponent={header}
          ListFooterComponent={footer}
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={64}
          onScroll={handleScroll}
          onScrollToIndexFailed={handleScrollToIndexFailed}
          contentContainerStyle={[styles.listContent, { paddingBottom: ecoBottomReserve(insets.bottom) }]}
          initialNumToRender={8}
          windowSize={9}
          maxToRenderPerBatch={6}
          updateCellsBatchingPeriod={60}
          onEndReachedThreshold={0.6}
          onEndReached={handleEndReached}
        />
      </ScrollEdgeMask>
    </View>
  )
}

export const JourneyView = memo(JourneyViewComponent)
