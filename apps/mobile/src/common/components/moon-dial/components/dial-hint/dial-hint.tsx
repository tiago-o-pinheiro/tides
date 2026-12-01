import Animated from 'react-native-reanimated'
import { sizes, typography } from '@tides/styleguide'
import { useCappedLineHeight } from '../../../../hooks/use-capped-line-height'
import { useDialHintCrossfade } from './hooks/use-dial-hint-crossfade'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'


type DialHintProps = {
  text: string
  emphasized?: boolean
}

export const DialHint = ({ text, emphasized = false }: DialHintProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const lineHeight = useCappedLineHeight(typography.eyebrow.lineHeight, sizes.fontScaleCeiling.fixed)
  const { previousText, currentStyle, previousStyle, showPrevious } =
    useDialHintCrossfade(text, emphasized)

  return (
    <Animated.View style={styles.slot} pointerEvents="none">
      {showPrevious ? (
        <Animated.Text
          style={[styles.text, styles.absolute, previousStyle, { lineHeight }]}
          maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
          numberOfLines={2}
        >
          {previousText}
        </Animated.Text>
      ) : null}
      <Animated.Text
        style={[styles.text, currentStyle, { lineHeight }]}
        maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
        numberOfLines={2}
      >
        {text}
      </Animated.Text>
    </Animated.View>
  )
}
