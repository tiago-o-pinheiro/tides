import { Text, View } from 'react-native'
import { sizes } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { stylesFor } from './styles'

type PageLineProps = {
  text: string
  onRetry?: () => void
}

export const PageLine = ({ text, onRetry }: PageLineProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  return (
    <View style={styles.root}>
      {onRetry ? (
        <QuietAction tone="secondary" label={text} onPress={onRetry} />
      ) : (
        <Text style={styles.line} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
          {text}
        </Text>
      )}
    </View>
  )
}
