import { StyleSheet, Text, View } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { byScheme, useTheme } from '@tides/ui/theme'

type ContextLineAction = {
  label: string
  accessibilityLabel: string
  accessibilityHint?: string
  onPress: () => void
}

type ContextLineProps = {
  text: string
  action?: ContextLineAction | undefined
}

const stylesFor = byScheme((colors) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[4],
  },
  text: {
    ...typography.bodySmall,
    flexShrink: 1,
    color: colors.text.tertiary,
  },
}))

export const ContextLine = ({ text, action }: ContextLineProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)

  return (
    <View style={styles.row}>
      <Text style={styles.text} maxFontSizeMultiplier={sizes.field.fontScaleCeiling.note}>
        {text}
      </Text>
      {action ? (
        <QuietAction
          tone="tertiary"
          scale="chrome"
          maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
          label={action.label}
          accessibilityLabel={action.accessibilityLabel}
          {...(action.accessibilityHint ? { accessibilityHint: action.accessibilityHint } : {})}
          onPress={action.onPress}
        />
      ) : null}
    </View>
  )
}
