import Animated from 'react-native-reanimated'
import { View } from 'react-native'
import { TAB_LABEL_FONT_SCALE_CEILING } from '@tides/styleguide'
import { useTheme } from '../../hooks/use-theme'
import { useLabelInk } from './hooks/use-label-ink'
import { stylesFor } from './styles'

type TabBarLabelProps = {
  label: string
  active: boolean
  lineHeight: number
}

export const TabBarLabel = ({ label, active, lineHeight }: TabBarLabelProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { activeStyle, restingStyle } = useLabelInk(active)

  return (
    <View
      style={styles.box}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Animated.Text
        style={[styles.active, activeStyle, { lineHeight }]}
        maxFontSizeMultiplier={TAB_LABEL_FONT_SCALE_CEILING}
        numberOfLines={1}
      >
        {label}
      </Animated.Text>
      <Animated.Text
        style={[styles.resting, restingStyle, { lineHeight }]}
        maxFontSizeMultiplier={TAB_LABEL_FONT_SCALE_CEILING}
        numberOfLines={1}
      >
        {label}
      </Animated.Text>
    </View>
  )
}
