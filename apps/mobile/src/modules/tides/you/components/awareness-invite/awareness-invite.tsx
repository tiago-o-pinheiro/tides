import { useState } from 'react'
import { Text, View } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { duration, easing, sizes } from '@tides/styleguide'
import { Button, Plate, QuietAction, SectionHeader } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'
import { useTranslate } from '../../../../language'
import { AwarenessIntroHost } from '../../../awareness/components/awareness-intro-host'
import { useInviteDismissed } from './hooks/use-invite-dismissed'
import { stylesFor } from './styles'

type AwarenessInviteProps = {
  userId: string
  invitable: boolean
}

export const AwarenessInvite = ({ userId, invitable }: AwarenessInviteProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const { isDismissed, dismiss } = useInviteDismissed(userId)
  const [isPopupVisible, setIsPopupVisible] = useState(false)

  const fade = reduceMotion
    ? {}
    : {
        entering: FadeIn.duration(duration.gentle).easing(easing.gentle),
        exiting: FadeOut.duration(duration.fast).easing(easing.gentle),
      }
  const isShown = invitable && !isDismissed

  return (
    <>
      {isShown ? (
        <Animated.View
          style={styles.root}
          {...fade}
        >
          <SectionHeader title={t('awareness.consent.title')} />
          <Plate>
            <View style={styles.body}>
              <Text style={styles.sub} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
                {t('you.noticed.invite.sub')}
              </Text>
              <View style={styles.actions}>
                <Button
                  size="compact"
                  variant="secondary"
                  label={t('you.noticed.invite.open')}
                  onPress={() => setIsPopupVisible(true)}
                />
                <QuietAction
                  label={t('you.noticed.invite.dismiss')}
                  tone="tertiary"
                  surface="plate"
                  onPress={dismiss}
                />
              </View>
            </View>
          </Plate>
        </Animated.View>
      ) : null}
      <AwarenessIntroHost visible={isPopupVisible} onClose={() => setIsPopupVisible(false)} />
    </>
  )
}
