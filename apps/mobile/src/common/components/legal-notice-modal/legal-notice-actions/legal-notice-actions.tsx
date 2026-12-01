import { Text, View } from 'react-native'
import Animated, { FadeIn, type EntryOrExitLayoutType } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { duration, easing, spacing } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../../modules/language'
import { stylesFor } from './styles'
import { Button } from '@tides/ui'

type LegalNoticeActionsProps = {
  entering: EntryOrExitLayoutType
  accepting: boolean
  failed: boolean
  onAccept: () => void
  onNotNow: () => void
}

export const LegalNoticeActions = ({
  entering,
  accepting,
  failed,
  onAccept,
  onNotNow,
}: LegalNoticeActionsProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const insets = useSafeAreaInsets()

  return (
    <>
      <Animated.View entering={entering} style={styles.pairRow}>
        <View style={styles.pairChoice}>
          <Button
            size="compact"
            label={t('legal.notice.accept')}
            accessibilityLabel={t('legal.notice.accept.a11y')}
            loading={accepting}
            onPress={onAccept}
          />
        </View>
        <View style={styles.pairChoice}>
          <Button
            size="compact"
            variant="secondary"
            label={t('legal.notice.decline')}
            accessibilityHint={t('legal.notice.decline.a11y')}
            onPress={onNotNow}
          />
        </View>
      </Animated.View>

      {failed ? (
        <Animated.View
          entering={FadeIn.duration(duration.gentle).easing(easing.gentle)}
        >
          <Text style={styles.failedNote}>{t('entry.error.save')}</Text>
        </Animated.View>
      ) : null}

      <View style={{ height: insets.bottom + spacing[6] }} />
    </>
  )
}
