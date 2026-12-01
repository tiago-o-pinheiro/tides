import { useEffect } from 'react'
import { AccessibilityInfo, Platform, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { sizes } from '@tides/styleguide'
import { QuietAction } from '../quiet-action'
import { useNoticeFade } from './hooks/use-notice-fade'
import { stylesFor } from './styles'
import { useTheme } from '../../theme'

type UndoNoticeProps = {
  message: string
  actionLabel: string
  actionAccessibilityLabel: string
  onUndo: () => void
  fading?: boolean
}

export const UndoNotice = ({ message, actionLabel, actionAccessibilityLabel, onUndo, fading = false }: UndoNoticeProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { animatedStyle } = useNoticeFade(fading)

  const announcesItself = Platform.OS === 'android'

  useEffect(() => {
    if (!announcesItself) AccessibilityInfo.announceForAccessibility(message)
  }, [message, announcesItself])

  return (
    <Animated.View style={[styles.root, animatedStyle]} accessibilityLiveRegion={announcesItself ? 'polite' : 'none'}>
      <Text style={styles.message} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
        {message}
      </Text>
      <View
        pointerEvents={fading ? 'none' : 'auto'}
        accessibilityElementsHidden={fading}
        importantForAccessibility={fading ? 'no-hide-descendants' : 'auto'}
      >
        <QuietAction
          scale="chrome"
          tone="secondary"
          surface="plate"
          label={actionLabel}
          accessibilityLabel={actionAccessibilityLabel}
          disabled={fading}
          onPress={onUndo}
        />
      </View>
    </Animated.View>
  )
}
