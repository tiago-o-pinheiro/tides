import { Text } from 'react-native'
import { sizes } from '@tides/styleguide'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type SettingsSectionHeaderProps = {
  children: string
  first?: boolean
}

export const SettingsSectionHeader = ({
  children,
  first = false,
}: SettingsSectionHeaderProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  return (
    <Text
      style={[
        styles.header,
        { paddingTop: first ? sizes.settings.sectionGapFirst : sizes.settings.sectionGapTop },
      ]}
      accessibilityRole="header"
      maxFontSizeMultiplier={1.3}
    >
      {children}
    </Text>
  )
}
