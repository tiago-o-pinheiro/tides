import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { useTheme } from '../../hooks/use-theme'
import { styles } from './styles'

type EmptyStateProps = {
  title: string
  body: string
  figure?: ReactNode
  action?: ReactNode
}

export const EmptyState = ({ title, body, figure, action }: EmptyStateProps) => {
  const { colors } = useTheme()
  return (
    <View style={styles.root}>
      {figure ? <View style={styles.figure}>{figure}</View> : null}
      <Text
        accessibilityRole="header"
        style={[typography.title3, styles.text, { color: colors.text.primary }]}
        maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
      >
        {title}
      </Text>
      <Text
        style={[typography.body, styles.text, { color: colors.text.secondary }]}
        maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
      >
        {body}
      </Text>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  )
}
