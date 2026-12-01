import { StyleSheet, View } from 'react-native'
import { radius } from '@tides/styleguide'
import {
  useOnbTheme,
  type OnbMode,
} from '../../../../onboarding/components/onboarding.theme'
import { useTheme } from '@tides/ui/theme'


type LocationGlyphProps = {
  mode?: OnbMode
  primary?: boolean
}

export const LocationGlyph = ({
  mode = 'dark',
  primary = false,
}: LocationGlyphProps) => {
  const { colors } = useTheme()
  const th = useOnbTheme(mode)
  const stroke = primary ? colors.text.primary : th.inkSecondary
  return (
    <View style={[styles.ring, { borderColor: stroke }]}>
      <View style={[styles.core, { backgroundColor: stroke }]} />
    </View>
  )
}

const styles = StyleSheet.create({
  ring: {
    width: 12,
    height: 12,
    borderRadius: radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  core: {
    width: 3,
    height: 3,
    borderRadius: radius.full,
  },
})
