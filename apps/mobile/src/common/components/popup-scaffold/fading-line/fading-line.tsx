import { type StyleProp, type TextStyle } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'
import { sizes } from '@tides/styleguide'
import { readingLineOpacity } from '../lib/reading-line-opacity'
import {
  type ReadingFadeBand,
  type ReadingFadeGeometry,
} from '../popup-scaffold.types'
import { stylesFor } from '../styles'
import { useTheme } from '@tides/ui/theme'

type FadingLineProps = {
  text: string
  top: number
  height: number
  bandLineHeight: number
  maxFontScale?: number
  textStyle?: StyleProp<TextStyle>
  geometry: ReadingFadeGeometry
  band?: ReadingFadeBand
}

export const FadingLine = ({
  text,
  top,
  height,
  bandLineHeight,
  maxFontScale,
  textStyle,
  geometry,
  band,
}: FadingLineProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { scrollY, viewport, content, gate, bodyOffsetY } = geometry
  const { bandLinesTop, bandLinesBottom } = band ?? sizes.readingFade

  const fadeStyle = useAnimatedStyle(() => ({
    opacity: readingLineOpacity({
      lineTop: top,
      lineHeight: height,
      bandLineHeight,
      bodyOffsetY: bodyOffsetY.value,
      scrollY: scrollY.value,
      viewport: viewport.value,
      content: content.value,
      gate: gate.value,
      bandLinesTop,
      bandLinesBottom,
    }),
  }))

  return (
    <Animated.Text
      style={[textStyle ?? styles.body, styles.bodyLine, { top }, fadeStyle]}
      numberOfLines={1}
      {...(maxFontScale === undefined ? {} : { maxFontSizeMultiplier: maxFontScale })}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {text}
    </Animated.Text>
  )
}
