import { Text, View } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { useTheme } from '../../hooks/use-theme'
import { styles } from './styles'

type SectionHeaderProps = {
  title: string
  eyebrow?: string
  sub?: string
  level?: 'section' | 'page'
}

export const SectionHeader = ({ title, eyebrow, sub, level = 'section' }: SectionHeaderProps) => {
  const { colors } = useTheme()
  const isPage = level === 'page'
  return (
    <View style={styles.root}>
      {eyebrow ? (
        <Text
          style={[typography.eyebrow, { color: colors.text.tertiary }]}
          maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}
        >
          {eyebrow}
        </Text>
      ) : null}
      <Text
        accessibilityRole="header"
        style={[isPage ? typography.title1 : typography.title3, { color: colors.text.primary }]}
        maxFontSizeMultiplier={isPage ? sizes.fontScaleCeiling.display : sizes.fontScaleCeiling.title}
        numberOfLines={isPage ? 1 : undefined}
      >
        {title}
      </Text>
      {sub ? (
        <Text
          style={[typography.body, { color: colors.text.secondary }]}
          maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
        >
          {sub}
        </Text>
      ) : null}
    </View>
  )
}
