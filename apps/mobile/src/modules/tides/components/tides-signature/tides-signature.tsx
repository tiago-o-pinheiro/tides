import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { sizes } from '@tides/styleguide'
import { useBreath } from '@tides/ui/hooks/use-breath'
import { useTheme } from '@tides/ui/theme'
import { TideLineMark } from '../tide-line-mark'
import { stylesFor } from './styles'

type TidesSignatureProps = {
  label: string
  breathing?: boolean
}

export const TidesSignature = ({ label, breathing = false }: TidesSignatureProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const breath = useBreath(breathing)

  return (
    <View style={styles.row} accessibilityRole="header" accessible accessibilityLabel={label}>
      <Animated.View style={[styles.mark, breath]}>
        <TideLineMark
          size={sizes.signature.markWidth}
          height={sizes.signature.markHeight}
          color={colors.text.secondary}
        />
      </Animated.View>
      <Text
        style={styles.label}
        maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}
        importantForAccessibility="no"
      >
        {label}
      </Text>
    </View>
  )
}
