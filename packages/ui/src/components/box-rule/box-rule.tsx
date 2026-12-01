import { View } from 'react-native'
import { useTheme } from '../../theme'
import { stylesFor } from './styles'

export const BoxRule = () => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)

  return <View style={styles.rule} />
}
