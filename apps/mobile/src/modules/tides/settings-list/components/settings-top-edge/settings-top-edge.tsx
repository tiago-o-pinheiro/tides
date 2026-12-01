import { Pressable, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { usePressAnimation } from '@tides/ui'
import { type TranslateFn } from '../../../../language'
import { DEV_LONG_PRESS_DELAY_MS } from '../../lib'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type SettingsTopEdgeProps = {
  t: TranslateFn
  onDone: () => void
  onDevLongPress?: () => void
}

export const SettingsTopEdge = ({ t, onDone, onDevLongPress }: SettingsTopEdgeProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const press = usePressAnimation({})

  return (
    <View style={styles.container}>
      <View
        style={styles.grabberRow}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <View style={styles.grabberDot} />
        <View style={styles.grabberBar} />
        <View style={styles.grabberDot} />
      </View>
      <View style={styles.titleRow}>
        <Pressable
          accessible
          accessibilityLabel={t('you.settings.title')}
          accessibilityHint={t('you.settings.action.close-hint')}
          style={styles.titleWrap}
          onLongPress={onDevLongPress}
          delayLongPress={DEV_LONG_PRESS_DELAY_MS}
        >
          <Text style={styles.title} maxFontSizeMultiplier={1.15} numberOfLines={1}>
            {t('you.settings.title')}
          </Text>
        </Pressable>
        <Pressable
          onPressIn={press.handlePressIn}
          onPressOut={press.handlePressOut}
          onPress={onDone}
          accessibilityRole="button"
          accessibilityLabel={t('you.done')}
          hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
        >
          <Animated.View style={press.animatedStyle}>
            <Text style={styles.done} maxFontSizeMultiplier={1.3} numberOfLines={1}>
              {t('you.done')}
            </Text>
          </Animated.View>
        </Pressable>
      </View>
    </View>
  )
}
