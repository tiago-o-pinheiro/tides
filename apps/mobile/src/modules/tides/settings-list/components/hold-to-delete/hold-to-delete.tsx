import { forwardRef, useImperativeHandle, useState } from 'react'
import { Pressable, Text } from 'react-native'
import Animated from 'react-native-reanimated'
import { useHoldToCommit } from '../../hooks/use-hold-to-commit'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

export type HoldToDeleteHandle = {
  reset: () => void
}

type HoldToDeleteProps = {
  label: string
  holdingLabel: string
  doneLabel: string
  accessibilityLabel: string
  accessibilityHint: string
  onCommit: () => void
}

export const HoldToDelete = forwardRef<HoldToDeleteHandle, HoldToDeleteProps>(
  (
    { label, holdingLabel, doneLabel, accessibilityLabel, accessibilityHint, onCommit },
    ref,
  ) => {
    const { scheme } = useTheme()
    const styles = stylesFor(scheme)
    const [phase, setPhase] = useState<'rest' | 'holding' | 'done'>('rest')
    const { fillStyle, start, release, reset } = useHoldToCommit({
      onCommit: () => {
        setPhase('done')
        onCommit()
      },
    })

    useImperativeHandle(
      ref,
      () => ({
        reset: () => {
          setPhase('rest')
          reset()
        },
      }),
      [reset],
    )

    const text = phase === 'done' ? doneLabel : phase === 'holding' ? holdingLabel : label

    return (
      <Pressable
        onPressIn={() => {
          if (phase === 'done') return
          setPhase('holding')
          start()
        }}
        onPressOut={() => {
          if (phase === 'done') return
          setPhase('rest')
          release()
        }}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={accessibilityHint}
        accessibilityActions={[{ name: 'activate' }]}
        onAccessibilityAction={(event) => {
          if (event.nativeEvent.actionName === 'activate') {
            setPhase('done')
            onCommit()
          }
        }}
        style={styles.pill}
      >
        <Animated.View pointerEvents="none" style={[styles.fill, fillStyle]} />
        <Text style={styles.label} maxFontSizeMultiplier={1.3} numberOfLines={1}>
          {text}
        </Text>
      </Pressable>
    )
  },
)

HoldToDelete.displayName = 'HoldToDelete'
