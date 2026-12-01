import { StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { layout, sizes, typography } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { byScheme, useTheme } from '@tides/ui/theme'

type SurfaceTopBarProps = {
  label: string
  onPress: () => void
  disabled?: boolean
  trailing?: string | null
}

const stylesFor = byScheme((colors) => StyleSheet.create({
  bar: {
    height: sizes.composer.topBar,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenGutter,
  },
  trailing: {
    ...typography.eyebrow,
    color: colors.text.tertiary,
    fontVariant: ['tabular-nums'],
  },
}))

export const SurfaceTopBar = ({ label, onPress, disabled = false, trailing = null }: SurfaceTopBarProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const insets = useSafeAreaInsets()

  return (
    <View style={{ paddingTop: insets.top }} pointerEvents="box-none">
      <View style={styles.bar} pointerEvents="box-none">
        <QuietAction
          scale="chrome"
          maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
          tone="secondary"
          label={label}
          onPress={onPress}
          disabled={disabled}
        />
        {trailing ? (
          <Text style={styles.trailing} maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}>
            {trailing}
          </Text>
        ) : null}
      </View>
    </View>
  )
}
