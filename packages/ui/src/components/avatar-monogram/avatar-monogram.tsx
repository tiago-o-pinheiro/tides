import { Text, View } from 'react-native'
import { useTheme } from '../../hooks/use-theme'
import { stylesFor } from './styles'

type AvatarMonogramProps = {
  initial: string
  size: number
  monogramFontSize: number
}

export const AvatarMonogram = ({ initial, size, monogramFontSize }: AvatarMonogramProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)

  return (
    <View style={[styles.circle, { width: size, height: size }]}>
      {initial.length > 0 ? (
        <Text
          style={[styles.monogram, { fontSize: monogramFontSize }]}
          maxFontSizeMultiplier={1}
        >
          {initial}
        </Text>
      ) : (
        <View style={styles.dot} />
      )}
    </View>
  )
}
