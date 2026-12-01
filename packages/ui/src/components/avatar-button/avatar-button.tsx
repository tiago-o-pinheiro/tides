import { Pressable } from 'react-native'
import Animated from 'react-native-reanimated'
import { sizes } from '@tides/styleguide'
import { AvatarMonogram } from '../avatar-monogram'
import { useAvatarPress } from './hooks/use-avatar-press'
import { AVATAR_HIT_SLOP } from './styles'

type AvatarButtonProps = {
  initial: string
  onPress: () => void
  accessibilityLabel: string
}

export const AvatarButton = ({ initial, onPress, accessibilityLabel }: AvatarButtonProps) => {
  const { animatedStyle, handlePressIn, handlePressOut } = useAvatarPress()

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        hitSlop={AVATAR_HIT_SLOP}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
      >
        <AvatarMonogram
          initial={initial}
          size={sizes.avatar.size}
          monogramFontSize={sizes.avatar.monogramFontSize}
        />
      </Pressable>
    </Animated.View>
  )
}
