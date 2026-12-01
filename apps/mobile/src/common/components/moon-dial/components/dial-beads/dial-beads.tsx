import { Pressable, View } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'
import { useDialBeadsDim } from './hooks/use-dial-beads-dim'
import { useBeadInvitation } from './hooks/use-bead-invitation'
import { BeadDot } from './components/bead-dot/bead-dot'
import { styles, BEAD_CELL } from './styles'

type DialBeadsProps = {
  moodWords: readonly string[]
  scrub: SharedValue<number>
  aimedJS: number
  holdProgress: SharedValue<number>
  tintCore: string | null
  tintHalo: string | null
  active: boolean
  dragging: boolean
  holding: boolean
  value: number | null
  interactive: boolean
  onJump: (index: number) => void
}

export const DialBeads = ({
  moodWords,
  scrub,
  aimedJS,
  holdProgress,
  tintCore,
  tintHalo,
  active,
  dragging,
  holding,
  value,
  interactive,
  onJump,
}: DialBeadsProps) => {
  const { animatedStyle } = useDialBeadsDim({ holdProgress })
  const invitation = useBeadInvitation({ dragging, holding, value })

  const count = moodWords.length

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      {moodWords.map((word, i) => (
        <Pressable
          key={i}
          onPress={() => onJump(i)}
          disabled={!interactive}
          accessibilityRole="radio"
          accessibilityLabel={word}
          accessibilityState={{ checked: i === value }}
          style={({ pressed }) => [
            styles.beadTap,
            { left: i * BEAD_CELL, opacity: pressed ? 0.85 : 1 },
          ]}
        >
          <View style={styles.beadCentre} pointerEvents="none">
            <BeadDot
              index={i}
              beadCount={count}
              scrub={scrub}
              isAimed={i === aimedJS}
              tintCore={tintCore}
              tintHalo={tintHalo}
              active={active}
              invitation={invitation}
            />
          </View>
        </Pressable>
      ))}
    </Animated.View>
  )
}
