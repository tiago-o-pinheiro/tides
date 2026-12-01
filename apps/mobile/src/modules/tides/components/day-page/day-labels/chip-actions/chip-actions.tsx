import Animated from 'react-native-reanimated'
import { QuietAction } from '@tides/ui'
import { useChipActionsReveal } from './hooks/use-chip-actions-reveal'
import { styles } from './styles'

type ChipActionsProps = {
  seeLabel: string
  removeLabel: string
  onSee?: (() => void) | undefined
  onRemove: () => void
}

export const ChipActions = ({ seeLabel, removeLabel, onSee, onRemove }: ChipActionsProps) => {
  const { animatedStyle } = useChipActionsReveal()
  return (
    <Animated.View style={[styles.root, animatedStyle]}>
      {onSee ? <QuietAction tone="secondary" surface="plate" label={seeLabel} onPress={onSee} /> : null}
      <QuietAction tone="tertiary" surface="plate" label={removeLabel} onPress={onRemove} />
    </Animated.View>
  )
}
