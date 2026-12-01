import { useEffect } from 'react'
import { AccessibilityInfo, Text } from 'react-native'
import Animated from 'react-native-reanimated'
import { sizes } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../../../language'
import { useNoticeFade } from './hooks/use-notice-fade'
import { stylesFor } from './styles'

type RemovedNoticeProps = {
  word: string
  fading: boolean
  onUndo: () => void
}

export const RemovedNotice = ({ word, fading, onUndo }: RemovedNoticeProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { animatedStyle } = useNoticeFade(fading)
  const removedLine = t('day.label.removed')

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(removedLine)
  }, [removedLine, word])

  return (
    <Animated.View style={[styles.root, animatedStyle]} accessibilityLiveRegion="polite">
      <Text style={styles.line} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
        {removedLine}
      </Text>
      <QuietAction
        tone="secondary"
        surface="plate"
        label={t('day.label.undo')}
        accessibilityLabel={t('day.label.undo.a11y', { word })}
        onPress={onUndo}
      />
    </Animated.View>
  )
}
