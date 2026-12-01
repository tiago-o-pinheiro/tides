import { Pressable, StyleSheet, Text } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { navHeight, sizes } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../../modules/language'
import { useReduceMotion } from '../../../hooks/use-reduce-motion'
import { HAZE_BOTTOM_GAP } from '../../haze-host/styles'
import { HAZE_LINE_ENTER_DELAY_MS } from '../hooks/use-decline-haze'
import { declineHazeEntering } from './legal-notice-decline-haze-entering'
import { stylesFor } from './styles'

type LegalNoticeDeclineHazeProps = {
  line: string
  heldForScreenReader: boolean
  onClose: () => void
}

export const LegalNoticeDeclineHaze = ({
  line,
  heldForScreenReader,
  onClose,
}: LegalNoticeDeclineHazeProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const insets = useSafeAreaInsets()
  const reduceMotion = useReduceMotion()

  const entering = declineHazeEntering(reduceMotion)

  return (
    <>
      <Pressable
        accessible={false}
        style={StyleSheet.absoluteFill}
        onPress={onClose}
      />
      <Animated.View
        entering={entering}
        style={[styles.line, { bottom: navHeight(insets.bottom) + HAZE_BOTTOM_GAP }]}
      >
        {heldForScreenReader ? (
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel={line}
            accessibilityHint={t('popup.action.close')}
          >
            <Text style={styles.text} maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}>{line}</Text>
          </Pressable>
        ) : (
          <Text style={styles.text} maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}>{line}</Text>
        )}
      </Animated.View>
    </>
  )
}
