import { useCallback, useState } from 'react'
import { type NativeScrollEvent, type NativeSyntheticEvent, RefreshControl, ScrollView, View } from 'react-native'
import Animated, { LinearTransition } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { duration, ecoBottomReserve, easing, sizes, spacing } from '@tides/styleguide'
import { SkyCanvas } from '../../../common/components'
import { AstroArt } from '../../../common/components/astro-art'
import { DiaryPageError } from '../components/diary/diary-page-error'
import { useReduceMotion } from '../../../common/hooks/use-reduce-motion'
import { useAuth } from '../../../core/services/auth'
import { ScrollEdgeMask, SectionHeader, usePlatformFeature } from '@tides/ui'
import { useTranslate } from '../../language'
import { astrologyOn } from '../lib/astrology-on'
import { SkyPlate } from '../echoes/sky-plate'
import { TopSlot } from '../echoes/top-slot'
import { useTopSlot } from '../echoes/top-slot/hooks/use-top-slot'
import { selectSkyPlate, type SkyPlateRow } from '../echoes/lib/select-sky-plate'
import { useCoverScroll } from '../you/hooks/use-cover-scroll'
import { NatalRow } from '../you/components/natal-row'
import { NatalSkyHost } from '../you/components/natal-sky-host'
import { readNatalWheel } from '../you/components/natal-wheel'
import { useNatalContent } from '../you/hooks/use-natal-content'
import { useActiveInsights } from '../hooks/use-active-insights'
import { noticeEnterChoreography } from '../lib/notice-enter-choreography'
import { coverChromeGeometry, statusBarEdgeBand } from '../lib/scroll-edge-bands'
import { PageBackPill } from '../components/page-back-pill'
import { PageChromeRow } from '../components/page-chrome-row'
import { useEchoesScroll } from './hooks/use-echoes-scroll'
import { useEchoesRefresh } from './hooks/use-echoes-refresh'
import { styles } from './Sky.view.styles'
import { byScheme, useTheme } from '@tides/ui/theme'

export type SkyViewProps = {
  backLabel: string
  onBack: () => void
  onOpenPaywall?: () => void
}

const refreshTintFor = byScheme((colors) => colors.sage.ink)

const NO_SKY_ROWS: readonly SkyPlateRow[] = []

export const SkyView = ({ backLabel, onBack, onOpenPaywall }: SkyViewProps) => {
  const { colors, scheme } = useTheme()
  const REFRESH_TINT = refreshTintFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const { user } = useAuth()

  const { scrollY, timeOfDay, handleScroll: trackScroll, insetTop } = useEchoesScroll()
  const geometry = coverChromeGeometry(insetTop, sizes.astro.skyHeader)
  const { handleScroll: trackArt, isOverCover: isOverArt } = useCoverScroll(geometry.flipAt)
  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>): void => {
    trackScroll(event)
    trackArt(event)
  }
  const insetBottom = useSafeAreaInsets().bottom
  const { insights, refetch } = useActiveInsights(true)
  const { slot, retryHoroscope } = useTopSlot(onOpenPaywall)
  const { refreshing, handleRefresh } = useEchoesRefresh(refetch, retryHoroscope)

  const layerOn = astrologyOn(user, usePlatformFeature('astrology'))
  const natal = useNatalContent(layerOn ? user : null)
  const [natalOpen, setNatalOpen] = useState(false)
  const skyRows = layerOn ? selectSkyPlate({ insights }) : NO_SKY_ROWS
  const nothingToShow = slot.kind === 'none' && skyRows.length === 0

  const entering = noticeEnterChoreography({
    reduceMotion,
    topSlotPresent: slot.kind !== 'none',
    findingPresent: false,
    planetRowCount: skyRows.length,
  })

  const tailLayoutProps = reduceMotion
    ? {}
    : { layout: LinearTransition.duration(duration.slow).easing(easing.gentle) }

  const openNatal = () => setNatalOpen(true)
  const closeNatal = useCallback(() => setNatalOpen(false), [])

  const tabBarClearance = ecoBottomReserve(insetBottom)

  return (
    <View style={styles.root}>
      <SkyCanvas scrollY={scrollY} timeOfDay={timeOfDay} reduceMotion={reduceMotion} />

      <View style={styles.scrollViewport}>
        <ScrollEdgeMask {...statusBarEdgeBand(insetTop)} scrollY={scrollY} everyScheme restUntil={layerOn ? geometry.restUntil : 0}>
          <ScrollView
            contentContainerStyle={{ paddingBottom: tabBarClearance }}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={64}
            onScroll={handleScroll}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                progressViewOffset={insetTop}
                tintColor={REFRESH_TINT}
                colors={[REFRESH_TINT]}
                progressBackgroundColor={colors.background.base}
              />
            }
          >
            <View collapsable={false} style={layerOn ? undefined : { paddingTop: insetTop + sizes.composer.topBar + spacing[4] }}>
              {layerOn ? (
                <View>
                  <View pointerEvents="none">
                    <AstroArt artKey="cielo" height={sizes.astro.skyHeader} fade="canvas" ownsStatusBar={isOverArt} />
                  </View>
                </View>
              ) : null}
              <Animated.View entering={entering.titleEntering} style={layerOn ? styles.headerUnderArt : styles.header}>
                <SectionHeader level="page" title={t('sky.page.title')} sub={t('sky.page.sub')} />
              </Animated.View>

              <Animated.View entering={entering.topSlotEntering} {...tailLayoutProps}>
                {slot.kind === 'none' ? null : (
                  <View style={styles.card}>
                    <TopSlot {...slot} card />
                  </View>
                )}
                {nothingToShow ? <DiaryPageError onRetry={() => { void handleRefresh() }} /> : null}

                <SkyPlate
                  rows={skyRows}
                  rubricEntering={entering.rubricEntering}
                  rowEntering={entering.planetRowEntering}
                  labelKey="sky.today.title"
                />
                {layerOn && natal.state === 'content' && natal.content.kind === 'ready' ? (
                  <View style={styles.door}>
                    <NatalRow model={readNatalWheel(natal.chart)} onPress={openNatal} />
                  </View>
                ) : null}
              </Animated.View>
            </View>
          </ScrollView>
        </ScrollEdgeMask>
      </View>

      <PageChromeRow>
        <PageBackPill label={backLabel} onPress={onBack} onImage={layerOn && isOverArt} />
      </PageChromeRow>

      <NatalSkyHost open={natalOpen} onClose={closeNatal} timeOfDay={timeOfDay} />
    </View>
  )
}
