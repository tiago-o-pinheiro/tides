import { ScrollView, Text, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { type TimeOfDay } from '@tides/astro'
import type { TranslationKey } from '@tides/translations'
import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { AtmosphereBackground } from '../../../../common/components'
import { AstroArt } from '../../../../common/components/astro-art'
import { ASTRO_ART } from '../../../../common/lib/astro-art'
import { useCappedLineHeight } from '../../../../common/hooks/use-capped-line-height'
import { useAuth } from '../../../../core/services/auth'
import { useTranslate } from '../../../language'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { astrologyOn } from '../../lib/astrology-on'
import { IconButton, Plate, ScrollEdgeMask, SectionHeader } from '@tides/ui'
import { NatalChapter } from '../components/natal-chapter'
import { NatalSignChips } from '../components/natal-sign-chips'
import { NatalWheel, readNatalWheel } from '../components/natal-wheel'
import { useNatalContent } from '../hooks/use-natal-content'
import { planetNameKey } from '../lib/natal-vocab'
import { SIGN_NAME_KEY } from '../lib/sign-name-key'
import { PageChromeRow } from '../../components/page-chrome-row'
import { buildBirthMoment } from '../lib/build-birth-moment'
import { coverChromeGeometry, statusBarEdgeBand } from '../../lib/scroll-edge-bands'
import { useCoverScroll } from '../hooks/use-cover-scroll'
import { stylesFor } from './NatalSky.view.styles'
import { useTheme } from '@tides/ui/theme'

type NatalSkyViewProps = {
  onBack: () => void
  timeOfDay?: TimeOfDay
}

const PLATE_INSET = 2 * layout.screenGutter + 2 * spacing[6]
const PROSE_SCALE_CEILING = 1.6

const MOVEMENT_EYEBROW_KEY: Record<'sun' | 'moon' | 'asc', TranslationKey> = {
  sun: 'you.natal.chapter.sun.eyebrow',
  moon: 'you.natal.chapter.moon.eyebrow',
  asc: 'you.natal.chapter.rising.eyebrow',
}

export const NatalSkyView = ({ onBack, timeOfDay = 'evening' }: NatalSkyViewProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const { user } = useAuth()
  const astrologyEnabled = astrologyOn(user, usePlatformFeature('astrology'))
  const natal = useNatalContent(astrologyEnabled ? (user ?? null) : null)

  const moment = buildBirthMoment(user ?? null, t)
  const wheelSize = Math.min(sizes.you.natalWheel, width - PLATE_INSET)
  const ascendantGlyph =
    natal.state === 'content' && natal.content.kind === 'ready'
      ? natal.content.movements.find((movement) => movement.factor === 'asc')?.signGlyph
      : undefined
  const hasArt = ASTRO_ART.available
  const geometry = coverChromeGeometry(insets.top, sizes.astro.skyHeader)
  const { scrollY, handleScroll, isOverCover } = useCoverScroll(geometry.flipAt)
  const eyebrowLineHeight = useCappedLineHeight(
    typography.eyebrow.lineHeight,
    sizes.fontScaleCeiling.eyebrow,
  )
  const titleLineHeight = useCappedLineHeight(
    typography.title1.lineHeight,
    sizes.fontScaleCeiling.title,
  )
  const birthLineHeight = useCappedLineHeight(
    typography.label.lineHeight,
    PROSE_SCALE_CEILING,
  )

  return (
    <View style={styles.root}>
      <AtmosphereBackground timeOfDay={timeOfDay}>
        <ScrollEdgeMask
          {...statusBarEdgeBand(insets.top)}
          scrollY={scrollY}
          everyScheme
          restUntil={hasArt ? geometry.restUntil : 0}
        >
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={{ paddingBottom: insets.bottom + spacing[14] }}
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={handleScroll}
          >
            {hasArt ? (
              <AstroArt
                artKey="natal"
                height={sizes.astro.skyHeader}
                fade="canvas"
                ownsStatusBar={isOverCover}
              />
            ) : null}
            <View
              style={[
                styles.content,
                { paddingTop: hasArt ? spacing[4] : insets.top + sizes.composer.topBar + spacing[8] },
              ]}
            >
              <Text
                style={[styles.eyebrow, { lineHeight: eyebrowLineHeight }]}
                maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}
              >
                {t('tu.natal.eyebrow')}
              </Text>
              <Text
                style={[styles.title, { lineHeight: titleLineHeight }]}
                maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
                accessibilityRole="header"
              >
                {t('you.natal.row')}
              </Text>
              {moment ? (
                <Text
                  style={[styles.whisper, { lineHeight: birthLineHeight }]}
                  maxFontSizeMultiplier={PROSE_SCALE_CEILING}
                >
                  {moment}
                </Text>
              ) : null}

              {natal.state === 'content' ? (
                <View style={styles.movement}>
                  {natal.content.kind === 'unreadable' ? (
                    <Text style={styles.unreadable} maxFontSizeMultiplier={PROSE_SCALE_CEILING}>
                      {natal.content.line}
                    </Text>
                  ) : null}
                  {natal.content.kind === 'ready' ? (
                    <View style={styles.sections}>
                      <View style={styles.block}>
                        <Plate>
                          <View style={styles.chart}>
                            <NatalWheel
                              model={readNatalWheel(natal.chart)}
                              size={wheelSize}
                              variant="full"
                              accessibilityLabel={t('you.natal.sky.wheel.a11y')}
                            />
                            <NatalSignChips movements={natal.content.movements} />
                            <Text style={styles.caption} maxFontSizeMultiplier={PROSE_SCALE_CEILING}>
                              {t('you.natal.sky.caption')}
                            </Text>
                          </View>
                        </Plate>
                      </View>
                      <View style={styles.block}>
                        <SectionHeader title={t('you.natal.section.big3')} />
                        {natal.content.movements.map((movement) => (
                          <NatalChapter
                            key={movement.factor}
                            eyebrow={t(MOVEMENT_EYEBROW_KEY[movement.factor])}
                            signGlyph={movement.signGlyph}
                            title={t(SIGN_NAME_KEY[movement.signGlyph])}
                            body={movement.body}
                          />
                        ))}
                      </View>
                      {natal.content.planetGroups.map((group) => (
                        <View key={group.kind} style={styles.block}>
                          <SectionHeader title={group.title} />
                          {group.insights.map((insight) => (
                            <NatalChapter
                              key={insight.planet}
                              eyebrow={t(planetNameKey(insight.planet))}
                              signGlyph={insight.signGlyph}
                              title={t(SIGN_NAME_KEY[insight.signGlyph])}
                              body={insight.body}
                            />
                          ))}
                        </View>
                      ))}
                      {natal.content.chartRuler && ascendantGlyph ? (
                        <View style={styles.block}>
                          <SectionHeader title={natal.content.chartRuler.title} />
                          <NatalChapter
                            eyebrow={t(planetNameKey(natal.content.chartRuler.planetGlyph))}
                            signGlyph={natal.content.chartRuler.signGlyph ?? ascendantGlyph}
                            title={
                              natal.content.chartRuler.signGlyph
                                ? t(SIGN_NAME_KEY[natal.content.chartRuler.signGlyph])
                                : natal.content.chartRuler.rubric
                            }
                            body={natal.content.chartRuler.body}
                          />
                        </View>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              ) : (
                <Text
                  style={[styles.unreadable, styles.movement]}
                  maxFontSizeMultiplier={PROSE_SCALE_CEILING}
                >
                  {t('tu.natal.unreadable')}
                </Text>
              )}

              <Text style={styles.closing} maxFontSizeMultiplier={PROSE_SCALE_CEILING}>
                {t('you.natal.sky.closing')}
              </Text>
            </View>
          </ScrollView>
        </ScrollEdgeMask>
        <PageChromeRow>
          <IconButton
            glyph="back"
            onImage={hasArt && isOverCover}
            floating
            onPress={onBack}
            accessibilityLabel={t('you.settings.action.back')}
          />
        </PageChromeRow>
      </AtmosphereBackground>
    </View>
  )
}
