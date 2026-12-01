import { type ComponentProps } from 'react'
import { View } from 'react-native'
import Animated, { FadeOut } from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'
import { ImpressionCard, ImpressionPopup } from '../../awareness/components'
import { useHeldValue } from '../../awareness/hooks/use-held-value'
import { usePopupSubject } from '../../awareness/hooks/use-popup-subject'
import { selectEchoesImpression } from '../../awareness/lib/select-echoes-impression'
import { EcoRubric } from '../eco-rubric'
import { styles } from './styles'

type Entering = NonNullable<ComponentProps<typeof Animated.View>['entering']>

type EchoesImpressionCardProps = {
  view: Models.AwarenessView | null
  hasFinding: boolean
  entering: Entering
}

export const EchoesImpressionCard = ({ view, hasFinding, entering }: EchoesImpressionCardProps) => {
  const reduceMotion = useReduceMotion()
  const { subject, openFor, close } = usePopupSubject()
  const shownView = useHeldValue(view, subject.visible)
  const impression = selectEchoesImpression(shownView)

  const leaving = reduceMotion
    ? {}
    : { exiting: FadeOut.duration(duration.gentle).easing(easing.gentle) }

  return (
    <>
      {impression === null ? null : (
        <Animated.View key={impression.key} entering={entering} {...leaving}>
          {hasFinding ? null : (
            <View style={styles.rubric}>
              <EcoRubric labelKey="notice.patterns.rubric" />
            </View>
          )}
          <View style={hasFinding ? styles.followingCard : styles.firstCard}>
            <ImpressionCard impression={impression} variant="echoes" onOpen={openFor} />
          </View>
        </Animated.View>
      )}

      {subject.impression === null ? null : (
        <ImpressionPopup
          key={subject.openId}
          impression={subject.impression}
          variant="echoes"
          visible={subject.visible}
          onClose={close}
        />
      )}
    </>
  )
}
