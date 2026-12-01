import { Pressable, View } from 'react-native'
import Animated from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { sizes } from '@tides/styleguide'
import { useControlScale } from '../../hooks/use-control-scale'
import { useSwitchMotion } from './hooks/use-switch-motion'
import { useSwitchSavingBreath } from './hooks/use-switch-saving-breath'
import { styles } from './styles'

export type SwitchProps = {
  on: boolean
  onChange: (next: boolean) => void
  accessibilityLabel: string
  onLabel: string
  offLabel: string
  disabled?: boolean
  /** The channel is closed (e.g. OS permission) — caps the channel, never the knob. */
  blocked?: boolean
  saving?: boolean
  stateNote?: string | undefined
  /** Injected by the host app so covered surfaces can pause decorative motion. */
  motionAwake?: boolean
}

export const Switch = ({
  on,
  onChange,
  accessibilityLabel,
  onLabel,
  offLabel,
  disabled = false,
  blocked = false,
  saving = false,
  stateNote,
  motionAwake = true,
}: SwitchProps) => {
  const ctl = useControlScale()
  const base = sizes.control.toggle
  const width = Math.round(base.width * ctl)
  const height = Math.round(base.height * ctl)
  const knob = Math.round(base.knob * ctl)
  const channelH = Math.max(3, Math.round(base.channel * ctl))
  const travel = width - knob

  const { channelStyle, knobPositionStyle, knobColorStyle } = useSwitchMotion({
    on,
    blocked,
    disabled,
    saving,
    travel,
  })
  const breathStyle = useSwitchSavingBreath(saving, motionAwake)

  const handlePress = () => {
    if (disabled) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onChange(!on)
  }

  return (
    <Pressable
      onPress={handlePress}
      disabled={disabled}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: on, disabled }}
      accessibilityValue={{ text: stateNote ?? (on ? onLabel : offLabel) }}
      hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
    >
      <View style={[styles.frame, { width, height }]}>
        <Animated.View style={[styles.channel, channelStyle, { height: channelH }]} />
        <Animated.View style={[styles.knobLane, knobPositionStyle, { width: knob }]}>
          <Animated.View
            style={[styles.knobFill, knobColorStyle, breathStyle, { width: knob, height: knob }]}
          />
        </Animated.View>
      </View>
    </Pressable>
  )
}
