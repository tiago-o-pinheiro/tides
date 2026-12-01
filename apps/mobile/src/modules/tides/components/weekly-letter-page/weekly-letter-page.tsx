import { Text, useWindowDimensions, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { type Models } from '@tides/models'
import { delay, duration, easing, sizes, spacing, typography } from '@tides/styleguide'
import { IconButton, Plate, ScrollEdgeMask } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { CellCover } from '../../../../common/components/cell-image'
import { useNowBand } from '../../../../common/hooks/use-now-band'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'
import { useCappedLineHeight } from '../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../language'
import { weeklyRangeLabel } from '../../echoes/lib/weekly-range'
import { riseEntering } from '../../../../common/lib/rise-entering'
import { coverChromeGeometry, statusBarEdgeBand } from '../../lib/scroll-edge-bands'
import { useAnimatedCoverScroll } from '../../you/hooks/use-animated-cover-scroll'
import { PageChromeRow } from '../page-chrome-row'
import { stylesFor } from './styles'

export type WeeklyLetterPageProps = {
  weekly: Models.InsightItem
  onBack: () => void
  bottomInset?: number
}

const TITLE_CEILING = sizes.fontScaleCeiling.title
const BODY_CEILING = sizes.fontScaleCeiling.body

export const WeeklyLetterPage = ({ weekly, onBack, bottomInset }: WeeklyLetterPageProps) => {
  const t = useTranslate()
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const reduceMotion = useReduceMotion()
  const band = useNowBand()
  const coverHeight = width * sizes.cellImage.coverAspect
  const geometry = coverChromeGeometry(insets.top, coverHeight)
  const { scrollY, scrollHandler, isOverCover } = useAnimatedCoverScroll(geometry.flipAt)
  const titleLineHeight = useCappedLineHeight(typography.title2.lineHeight, TITLE_CEILING)
  const bodyLineHeight = useCappedLineHeight(typography.voice.lineHeight, BODY_CEILING)
  const range = weeklyRangeLabel(weekly, t)
  const paragraphs = weekly.body.split(/\n\s*\n/).filter((paragraph) => paragraph.trim().length > 0)
  const headEntering = riseEntering({ ms: duration.breeze, ease: easing.silk, reduceMotion })
  const plateEntering = riseEntering({ ms: duration.breeze, delayMs: delay.tick, ease: easing.silk, reduceMotion })

  return (
    <View style={styles.root}>
      <ScrollEdgeMask {...statusBarEdgeBand(insets.top)} scrollY={scrollY} everyScheme restUntil={geometry.restUntil}>
        <Animated.ScrollView
          showsVerticalScrollIndicator={false}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          contentContainerStyle={[
            styles.content,
            { paddingBottom: bottomInset ?? insets.bottom + spacing[14] },
          ]}
        >
          <Animated.View entering={headEntering} style={styles.cover}>
            <CellCover cell={{ band, word: 'bien' }} height={coverHeight} ownsStatusBar={isOverCover} />
          </Animated.View>
          <Animated.View entering={headEntering} style={styles.head}>
            {range === null ? null : (
              <Text style={styles.range} numberOfLines={1} maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}>
                {range}
              </Text>
            )}
            <Text
              accessibilityRole="header"
              style={[styles.title, { lineHeight: titleLineHeight }]}
              maxFontSizeMultiplier={TITLE_CEILING}
            >
              {weekly.title}
            </Text>
          </Animated.View>
          <Animated.View entering={plateEntering} style={styles.plate}>
            <Plate variant="raised">
              {paragraphs.map((paragraph, index) => (
                <Text
                  key={index}
                  style={[styles.paragraph, { lineHeight: bodyLineHeight }, index === 0 ? null : styles.paragraphGap]}
                  maxFontSizeMultiplier={BODY_CEILING}
                >
                  {paragraph}
                </Text>
              ))}
            </Plate>
          </Animated.View>
        </Animated.ScrollView>
      </ScrollEdgeMask>
      <PageChromeRow>
        <IconButton glyph="back" accessibilityLabel={t('sky.page.back.a11y')} onPress={onBack} onImage={isOverCover} floating />
      </PageChromeRow>
    </View>
  )
}
