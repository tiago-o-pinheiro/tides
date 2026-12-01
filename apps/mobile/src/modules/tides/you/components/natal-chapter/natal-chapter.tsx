import { useState } from 'react'
import { StyleSheet, Text, useWindowDimensions, View, type TextLayoutEvent } from 'react-native'
import Animated, { LinearTransition } from 'react-native-reanimated'
import { duration, easing, radius, sizes, spacing, typography } from '@tides/styleguide'
import { ChromeGlyph, Glyph, Plate, QuietAction, type SignGlyph } from '@tides/ui'
import { byScheme, useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'
import { useTranslate } from '../../../../language'

type NatalChapterProps = {
  eyebrow: string
  signGlyph: SignGlyph
  title: string
  body: string
}

const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    head: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing[3],
    },
    tile: {
      width: sizes.astro.chapterTile,
      height: sizes.astro.chapterTile,
      borderRadius: radius.lg,
      backgroundColor: colors.surface.chip,
      alignItems: 'center',
      justifyContent: 'center',
    },
    heading: {
      flex: 1,
    },
    eyebrow: {
      ...typography.eyebrow,
      color: colors.text.tertiaryOnSurface,
    },
    title: {
      ...typography.title4,
      color: colors.text.primary,
    },
    bodyBox: {
      marginTop: spacing[4],
    },
    body: {
      ...typography.reading,
      color: colors.text.secondary,
    },
    measure: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      opacity: 0,
    },
    action: {
      marginTop: spacing[2],
      alignSelf: 'flex-start',
    },
  }),
)

export const NatalChapter = ({ eyebrow, signGlyph, title, body }: NatalChapterProps) => {
  const { scheme, colors } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const [isOpen, setIsOpen] = useState(false)
  const [isTruncatable, setIsTruncatable] = useState(false)
  const { fontScale } = useWindowDimensions()
  const chapterLines =
    fontScale > sizes.astro.chapterLinesLargeFontScale
      ? sizes.astro.chapterLinesLarge
      : sizes.astro.chapterLines
  const eyebrowLineHeight = useCappedLineHeight(
    typography.eyebrow.lineHeight,
    sizes.fontScaleCeiling.eyebrow,
  )
  const titleLineHeight = useCappedLineHeight(
    typography.title4.lineHeight,
    sizes.fontScaleCeiling.title,
  )
  const bodyLineHeight = useCappedLineHeight(
    typography.reading.lineHeight,
    sizes.fontScaleCeiling.body,
  )

  const layoutProps = reduceMotion
    ? {}
    : { layout: LinearTransition.duration(duration.slow).easing(easing.gentle) }

  const handleMeasure = (event: TextLayoutEvent) => {
    setIsTruncatable(event.nativeEvent.lines.length > chapterLines)
  }

  const handleToggle = () => setIsOpen((current) => !current)

  return (
    <Animated.View {...layoutProps}>
      <Plate>
        <View style={styles.head}>
          <View
            style={styles.tile}
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Glyph
              name={signGlyph}
              size={sizes.almanac.reading.glyph}
              color={colors.text.secondary}
            />
          </View>
          <View style={styles.heading}>
            <Text
              style={[styles.eyebrow, { lineHeight: eyebrowLineHeight }]}
              maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}
            >
              {eyebrow}
            </Text>
            <Text
              style={[styles.title, { lineHeight: titleLineHeight }]}
              maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
            >
              {title}
            </Text>
          </View>
        </View>
        <View style={styles.bodyBox}>
          <Text
            style={[styles.body, { lineHeight: bodyLineHeight }]}
            maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
            numberOfLines={isOpen ? undefined : chapterLines}
          >
            {body}
          </Text>
          <Text
            testID="natal-chapter-measure"
            style={[styles.body, styles.measure, { lineHeight: bodyLineHeight }]}
            maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            onTextLayout={handleMeasure}
          >
            {body}
          </Text>
        </View>
        {isTruncatable ? (
          <View style={styles.action}>
            <QuietAction
              tone="tertiary"
              surface="plate"
              label={t(isOpen ? 'you.natal.chapter.close' : 'you.natal.chapter.open')}
              onPress={handleToggle}
              trailing={
                isOpen ? null : (
                  <ChromeGlyph
                    name="unfold"
                    size={sizes.dayPage.unfoldGlyph}
                    color={colors.text.tertiaryOnSurface}
                  />
                )
              }
            />
          </View>
        ) : null}
      </Plate>
    </Animated.View>
  )
}
