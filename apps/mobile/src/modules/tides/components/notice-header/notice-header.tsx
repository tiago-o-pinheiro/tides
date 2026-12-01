import { type ComponentProps } from 'react'
import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { QuietAction } from '@tides/ui'
import { useTranslate } from '../../../language'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type EnteringAnimation = NonNullable<ComponentProps<typeof Animated.View>['entering']>

type NoticeHeaderProps = {
  entering: EnteringAnimation
  showTidesPlus: boolean
  onOpenPaywall?: (() => void) | undefined
}

export const NoticeHeader = ({
  entering,
  showTidesPlus,
  onOpenPaywall,
}: NoticeHeaderProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()

  return (
    <Animated.View entering={entering} style={styles.titleBlock}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>{t('notice.title')}</Text>
        {showTidesPlus && onOpenPaywall ? (
          <QuietAction
            tone="secondary"
            label={t('you.tidesplus.header')}
            onPress={onOpenPaywall}
            accessibilityLabel={t('you.tidesplus.header')}
            accessibilityHint={t('you.tidesplus.hint')}
          />
        ) : null}
      </View>
    </Animated.View>
  )
}
