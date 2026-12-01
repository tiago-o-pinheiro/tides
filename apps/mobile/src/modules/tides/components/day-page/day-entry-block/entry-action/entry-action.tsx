import { View } from 'react-native'
import { sizes } from '@tides/styleguide'
import { Button, ChromeGlyph } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { stylesFor } from './styles'

type EntryActionProps = {
  label: string
  accessibilityHint?: string
  onPress: () => void
  separated: boolean
}

export const EntryAction = ({ label, accessibilityHint, onPress, separated }: EntryActionProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)

  return (
    <View style={[styles.root, separated ? styles.separated : null]}>
      <Button
        size="compact"
        variant="secondary"
        label={label}
        {...(accessibilityHint ? { accessibilityHint } : {})}
        onPress={onPress}
        leadingGlyph={<ChromeGlyph name="write" size={sizes.button.compactGlyph} color={colors.text.secondary} />}
      />
    </View>
  )
}
