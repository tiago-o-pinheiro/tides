import { View } from 'react-native'
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { duration, easing } from '@tides/styleguide'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'
import { ImpressionCard } from '../../../awareness/components'
import { useSettledAfterMount } from '../../../awareness/hooks/use-settled-after-mount'
import { reviewRows } from '../../../awareness/lib/review-rows'
import { type ReviewGroups } from '../../../awareness/lib/review-groups'

type AwarenessReviewCardsProps = {
  groups: ReviewGroups
  onOpen: (impression: Models.AwarenessImpression) => void
}

export const AwarenessReviewCards = ({ groups, onOpen }: AwarenessReviewCardsProps) => {
  const reduceMotion = useReduceMotion()
  const settled = useSettledAfterMount()

  const motion = reduceMotion
    ? {}
    : {
        exiting: FadeOut.duration(duration.gentle).easing(easing.gentle),
        layout: LinearTransition.duration(duration.slow).easing(easing.gentle),
        ...(settled ? { entering: FadeIn.duration(duration.gentle).easing(easing.gentle) } : {}),
      }

  return (
    <View>
      {reviewRows(groups).map(({ impression, gapAbove }) => (
        <Animated.View key={impression.key} style={{ marginTop: gapAbove }} {...motion}>
          <ImpressionCard impression={impression} variant="page" onOpen={onOpen} />
        </Animated.View>
      ))}
    </View>
  )
}
