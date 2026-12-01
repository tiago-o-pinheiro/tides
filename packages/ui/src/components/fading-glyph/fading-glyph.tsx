import Animated from 'react-native-reanimated'
import { type StyleProp, type ViewStyle } from 'react-native'
import { sizes } from '@tides/styleguide'
import { useTheme } from '../../hooks/use-theme'
import { ChromeGlyph, type ChromeGlyphName } from '../chrome-glyph'
import { styles } from './styles'

type FadingGlyphProps = {
  name: ChromeGlyphName
  restStyle: StyleProp<ViewStyle>
  imageStyle: StyleProp<ViewStyle>
}

export const FadingGlyph = ({ name, restStyle, imageStyle }: FadingGlyphProps) => {
  const { colors } = useTheme()

  return (
    <>
      <Animated.View style={[styles.layer, restStyle]}>
        <ChromeGlyph name={name} size={sizes.chrome.glyph} color={colors.text.secondary} />
      </Animated.View>
      <Animated.View style={[styles.layer, imageStyle]}>
        <ChromeGlyph name={name} size={sizes.chrome.glyph} color={colors.text.onImage} />
      </Animated.View>
    </>
  )
}
