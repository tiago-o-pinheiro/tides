import Animated from 'react-native-reanimated'
import { useDriftTransition } from '../../../../common/hooks/use-drift-transition'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'
import { ReadingHolder } from './reading-holder'
import { ReadingInvitation } from './reading-invitation'
import { ReadingVoice } from './reading-voice'
import { topSlotRiseEntering } from './top-slot-entering'
import type { TopSlotProps } from './top-slot.types'

export const TopSlot = (props: TopSlotProps & { card?: boolean }) => {
  const reduceMotion = useReduceMotion()
  const { entering: driftEntering, exiting } = useDriftTransition()
  const entering = reduceMotion ? driftEntering : topSlotRiseEntering()

  if (props.kind === 'invitation') {
    return <ReadingInvitation onOpenPaywall={props.onOpenPaywall} />
  }
  if (props.kind === 'none') return null

  return (
    <Animated.View
      key={props.kind}
      entering={entering}
      exiting={exiting}
      accessibilityLiveRegion="polite"
    >
      {props.kind === 'pending' ? (
        <ReadingHolder />
      ) : (
        <ReadingVoice {...props.props} card={props.card ?? false} />
      )}
    </Animated.View>
  )
}
