import { Text, View } from 'react-native'
import { SettingsDot } from '../settings-dot'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type BigValueProps = {
  eyebrow: string
  value: string
  dot?: boolean
}

export const BigValue = ({ eyebrow, value, dot = false }: BigValueProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  return (
    <View style={styles.container}>
      <Text style={styles.eyebrow} maxFontSizeMultiplier={1.3} numberOfLines={1}>
        {eyebrow}
      </Text>
      <View style={styles.valueRow}>
        {dot ? (
          <View style={styles.dotWrap}>
            <SettingsDot size={5} color={colors.ink.rule} />
          </View>
        ) : null}
        <Text style={styles.value} maxFontSizeMultiplier={1.3} numberOfLines={2}>
          {value}
        </Text>
      </View>
    </View>
  )
}
