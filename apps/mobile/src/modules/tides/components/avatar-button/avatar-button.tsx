import { useCallback } from 'react'
import { View } from 'react-native'
import * as Haptics from 'expo-haptics'
import { AvatarButton as AvatarButtonBase, initialOf } from '@tides/ui'
import { styles } from './styles'

type AvatarButtonProps = {
  name: string
  onPress: () => void
  accessibilityLabel: string
}

export const AvatarButton = ({ name, onPress, accessibilityLabel }: AvatarButtonProps) => {
  const handlePress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onPress()
  }, [onPress])

  return (
    <View style={styles.wrap}>
      <AvatarButtonBase
        initial={initialOf(name)}
        onPress={handlePress}
        accessibilityLabel={accessibilityLabel}
      />
    </View>
  )
}
