import { Text, View } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { duration, easing, sizes } from '@tides/styleguide'
import { Button, QuietAction } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { PopupSheet } from '../../../../../common/components/popup-scaffold'
import { useTranslate } from '../../../../language'
import { TideLineMark } from '../../../components/tide-line-mark'
import { stylesFor } from './styles'

type AwarenessIntroPopupProps = {
  visible: boolean
  granting: boolean
  failed: boolean
  onTurnOn: () => void
  onSkip: () => void
}

export const AwarenessIntroPopup = ({
  visible,
  granting,
  failed,
  onTurnOn,
  onSkip,
}: AwarenessIntroPopupProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const title = t('awareness.consent.title')
  const body = [
    t('awareness.consent.purpose'),
    t('awareness.consent.reads'),
    t('awareness.consent.private'),
    t('awareness.consent.off'),
  ].join('\n\n')

  return (
    <PopupSheet
      visible={visible}
      onClose={onSkip}
      emblem={<TideLineMark size={sizes.almanac.sheetEmblem} />}
      identity={null}
      title={title}
      body={body}
      foot={
        <View>
          <Button
            variant="secondary"
            label={t('awareness.consent.accept')}
            accessibilityLabel={t('awareness.consent.accept.a11y')}
            loading={granting}
            onPress={onTurnOn}
          />
          {failed ? (
            <Animated.View entering={FadeIn.duration(duration.gentle).easing(easing.gentle)}>
              <Text style={styles.failedNote}>{t('awareness.consent.failed')}</Text>
            </Animated.View>
          ) : null}
        </View>
      }
      closeAction={
        <QuietAction
          scale="chrome"
          maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
          tone="tertiary"
          label={t('awareness.consent.decline')}
          accessibilityHint={t('awareness.consent.decline.a11y')}
          onPress={onSkip}
        />
      }
      a11yLabel={title}
      closeA11yLabel={t('awareness.consent.decline.a11y')}
    />
  )
}
