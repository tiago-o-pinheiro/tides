import { View } from 'react-native'
import { stylesFor } from './styles'
import { useTheme } from '../../theme'

export const SheetGrabber = () => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  return (
    <View
      style={styles.row}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={styles.dot} />
      <View style={styles.bar} />
      <View style={styles.dot} />
    </View>
  )
}
