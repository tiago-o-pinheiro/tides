import { View } from 'react-native'
import { useTheme } from '../../../hooks/use-theme'
import { styles } from '../styles'

export const FocusRing = () => {
  const { colors } = useTheme()
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={[styles.focusRing, { borderColor: colors.sage.ink }]}
    />
  )
}
