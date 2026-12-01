import { Platform, View } from 'react-native'
import { radius, sizes } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'

type SettingsDotProps = {
  size: number
  color: string
  glow?: boolean
  ring?: boolean
}

export const SettingsDot = ({ size, color, glow = false, ring = false }: SettingsDotProps) => {
  const { colors } = useTheme()
  return (
    <View
      style={[
        { width: size, height: size, borderRadius: radius.full, backgroundColor: color },
        ring
          ? {
              backgroundColor: colors.transparent,
              borderWidth: sizes.settings.choiceDot.ring,
              borderColor: color,
            }
          : null,
        glow && Platform.OS === 'ios'
          ? {
              shadowColor: color,
              shadowOpacity: 1,
              shadowRadius: 10,
              shadowOffset: { width: 0, height: 0 },
            }
          : null,
      ]}
    />
  )
}
