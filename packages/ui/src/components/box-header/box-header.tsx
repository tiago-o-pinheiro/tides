import { type ReactNode } from 'react'
import { Text, View } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { useTheme } from '../../hooks/use-theme'
import { styles } from './styles'

type BoxHeaderProps = {
  title: string
  sub?: string
  glyph?: ReactNode
}

export const BoxHeader = ({ title, sub, glyph }: BoxHeaderProps) => {
  const { colors } = useTheme()

  return (
    <View>
      <View style={styles.titleRow}>
        {glyph ? <View style={styles.glyph}>{glyph}</View> : null}
        <Text
          accessibilityRole="header"
          maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
          style={[typography.title3, styles.title, { color: colors.text.primary }]}
        >
          {title}
        </Text>
      </View>
      {sub ? (
        <Text
          maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
          style={[typography.body, styles.sub, { color: colors.text.secondary }]}
        >
          {sub}
        </Text>
      ) : null}
    </View>
  )
}
