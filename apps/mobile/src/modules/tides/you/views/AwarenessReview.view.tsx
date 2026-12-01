import { ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { type TimeOfDay } from '@tides/astro'
import { sizes, spacing, typography } from '@tides/styleguide'
import { AtmosphereBackground } from '../../../../common/components'
import { useCappedLineHeight } from '../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../language'
import { IconButton, ScrollEdgeMask } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { ImpressionPopup } from '../../awareness/components'
import { useAwarenessClaim } from '../../awareness/hooks/use-awareness-claim'
import { useAwarenessView } from '../../awareness/hooks/use-awareness-view'
import { useHeldValue } from '../../awareness/hooks/use-held-value'
import { usePopupSubject } from '../../awareness/hooks/use-popup-subject'
import { useRestoring } from '../../awareness/hooks/use-restoring'
import { groupImpressions } from '../../awareness/lib/review-groups'
import { AwarenessReviewCards } from '../components/awareness-review-cards'
import { AwarenessReviewHero } from '../components/awareness-review-hero'
import { AwarenessSetAside } from '../components/awareness-set-aside'
import { PageChromeRow } from '../../components/page-chrome-row'
import { statusBarEdgeBand } from '../../lib/scroll-edge-bands'
import { useScrollOffset } from '../hooks/use-scroll-offset'
import { stylesFor } from './AwarenessReview.view.styles'

type AwarenessReviewViewProps = {
  onBack: () => void
  timeOfDay?: TimeOfDay
}

const PROSE_SCALE_CEILING = sizes.you.essay.proseScaleCeiling
const TITLE_SCALE_CEILING = sizes.button.labelFontScaleCeiling

export const AwarenessReviewView = ({ onBack, timeOfDay = 'evening' }: AwarenessReviewViewProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const insets = useSafeAreaInsets()
  const { view } = useAwarenessView()
  const claim = useAwarenessClaim()
  const { subject, openFor, close } = usePopupSubject()
  const restoring = useRestoring()
  const { scrollY, handleScroll } = useScrollOffset()
  const titleLineHeight = useCappedLineHeight(typography.title1.lineHeight, TITLE_SCALE_CEILING)
  const introLineHeight = useCappedLineHeight(typography.reading.lineHeight, PROSE_SCALE_CEILING)
  const emptyLineHeight = useCappedLineHeight(
    typography.title3.lineHeight,
    PROSE_SCALE_CEILING,
  )

  const held = subject.visible || restoring.keys.length > 0
  const shownView = useHeldValue(view, held)
  const impressions = shownView?.impressions ?? []
  const setAside = shownView?.setAside ?? []
  const isEmpty = impressions.length === 0

  const handleRestore = (key: string): void => {
    restoring.begin(key)
    void claim(key, 'undo').then(() => restoring.end(key))
  }

  return (
    <View style={styles.root}>
      <AtmosphereBackground timeOfDay={timeOfDay}>
        <ScrollEdgeMask {...statusBarEdgeBand(insets.top)} scrollY={scrollY} everyScheme>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={{
              paddingTop: insets.top + sizes.composer.topBar + spacing[5],
              paddingBottom: insets.bottom + spacing[14],
            }}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={handleScroll}
          >
            <Text
              style={[styles.title, { lineHeight: titleLineHeight }]}
              accessibilityRole="header"
              maxFontSizeMultiplier={TITLE_SCALE_CEILING}
            >
              {t('awareness.review.title')}
            </Text>

            <View style={styles.hero}>
              <AwarenessReviewHero />
            </View>

            {isEmpty ? (
              <Text
                style={[styles.empty, { lineHeight: emptyLineHeight }]}
                maxFontSizeMultiplier={PROSE_SCALE_CEILING}
              >
                {t('awareness.review.empty')}
              </Text>
            ) : (
              <>
                <Text
                  style={[styles.intro, { lineHeight: introLineHeight }]}
                  maxFontSizeMultiplier={PROSE_SCALE_CEILING}
                >
                  {t('awareness.review.intro')}
                </Text>
                <View style={styles.cards}>
                  <AwarenessReviewCards groups={groupImpressions(impressions)} onOpen={openFor} />
                </View>
              </>
            )}

            {setAside.length === 0 ? null : (
              <AwarenessSetAside
                items={setAside}
                restoringKeys={restoring.keys}
                onRestore={handleRestore}
              />
            )}
          </ScrollView>
        </ScrollEdgeMask>
        <PageChromeRow>
          <IconButton
            glyph="back"
            floating
            onPress={onBack}
            accessibilityLabel={t('you.settings.action.back')}
          />
        </PageChromeRow>
      </AtmosphereBackground>

      {subject.impression === null ? null : (
        <ImpressionPopup
          key={subject.openId}
          impression={subject.impression}
          variant="page"
          visible={subject.visible}
          onClose={close}
        />
      )}
    </View>
  )
}
