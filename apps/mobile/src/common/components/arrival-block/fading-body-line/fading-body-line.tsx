import { Text } from 'react-native'
import { opacity } from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { chunksOf } from '../../../lib/text-chunks'
import { lastLineMul } from '../lib/last-line-fade'
import { ARRIVAL_FONT_SCALE_CEILING } from '../lib/arrival-slot-height'
import { stylesFor } from '../styles'
import { useTheme } from '@tides/ui/theme'

type FadingBodyLineProps = {
  text: string
}

export const FadingBodyLine = ({ text }: FadingBodyLineProps) => {
  const { colors, isLight: isLightTheme, scheme } = useTheme()
  const styles = stylesFor(scheme)
  return (
    <Text
      style={styles.bodyText}
      numberOfLines={1}
      ellipsizeMode="clip"
      maxFontSizeMultiplier={ARRIVAL_FONT_SCALE_CEILING.body}
    >
      {chunksOf(text).map((chunk, index) => (
        <Text
          key={index}
          style={{
            color: alpha(
              colors.text.primary,
              (isLightTheme ? opacity.arrival.bodyLight : opacity.arrival.body) * lastLineMul(chunk.u),
            ),
          }}
        >
          {chunk.text}
        </Text>
      ))}
    </Text>
  )
}
