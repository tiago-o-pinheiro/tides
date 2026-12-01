import { useEffect } from 'react'
import {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing, sizes } from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { byScheme, useTheme } from '../../../theme'

const switchInksFor = byScheme((colors, scheme) => {
  const isLight = scheme === 'light'
  const knobOff = alpha(colors.text.primary, isLight ? 0.7 : 0.4)
  const knobDisabled = colors.ink.faint
  return {
    CHANNEL_OFF: colors.material.hairlineCream,
    CHANNEL_ON: isLight ? alpha(colors.sage.ink, 0.34) : colors.sage.emph,
    CHANNEL_DISABLED_OFF: colors.ink.wash,
    CHANNEL_DISABLED_ON: colors.sage.soft,
    CHANNEL_SAVING: alpha(colors.sage.hue, 0.62),
    KNOB_OFF: isLight ? colors.background.base : knobOff,
    KNOB_OFF_RING: knobOff,
    KNOB_ON: colors.sage.ink,
    KNOB_DISABLED: knobDisabled,
    KNOB_DISABLED_OFF_FILL: isLight ? colors.background.base : knobDisabled,
    KNOB_DISABLED_OFF_RING: isLight ? colors.toggle.knobDisabled : knobDisabled,
    KNOB_DISABLED_ON: isLight ? colors.toggle.knobDisabledOn : knobDisabled,
    KNOB_RING_WIDTH: isLight ? sizes.control.toggle.knobRing : 0,
  }
})

type UseSwitchMotionArgs = {
  /** The user's wish — drives the knob, independent of whether the channel is open. */
  on: boolean
  /** The channel is closed (e.g. OS permission) — caps the channel at off, never the knob. */
  blocked: boolean
  disabled: boolean
  saving: boolean
  travel: number
}

export const useSwitchMotion = ({ on, blocked, disabled, saving, travel }: UseSwitchMotionArgs) => {
  const { scheme, isLight } = useTheme()
  const {
    CHANNEL_DISABLED_OFF,
    CHANNEL_DISABLED_ON,
    CHANNEL_OFF,
    CHANNEL_ON,
    CHANNEL_SAVING,
    KNOB_DISABLED,
    KNOB_DISABLED_OFF_FILL,
    KNOB_DISABLED_OFF_RING,
    KNOB_DISABLED_ON,
    KNOB_OFF,
    KNOB_OFF_RING,
    KNOB_ON,
    KNOB_RING_WIDTH,
  } = switchInksFor(scheme)
  const positionProgress = useSharedValue(on ? 1 : 0)
  const knobColorProgress = useSharedValue(on ? 1 : 0)
  const channelProgress = useSharedValue(on && !blocked ? 1 : 0)
  const savingProgress = useSharedValue(saving ? 1 : 0)

  useEffect(() => {
    positionProgress.value = withTiming(on ? 1 : 0, {
      duration: duration.gentle,
      easing: easing.silk,
    })
    knobColorProgress.value = withTiming(on ? 1 : 0, {
      duration: duration.gentle,
      easing: easing.silk,
    })
  }, [on, positionProgress, knobColorProgress])

  useEffect(() => {
    channelProgress.value = withTiming(on && !blocked ? 1 : 0, {
      duration: duration.gentle,
      easing: easing.silk,
    })
  }, [on, blocked, channelProgress])

  useEffect(() => {
    savingProgress.value = withTiming(saving ? 1 : 0, {
      duration: saving ? duration.normal : duration.gentle,
      easing: easing.gentle,
    })
  }, [saving, savingProgress])

  const channelStyle = useAnimatedStyle(() => {
    const offColor = disabled ? CHANNEL_DISABLED_OFF : CHANNEL_OFF
    const onColor = disabled ? CHANNEL_DISABLED_ON : CHANNEL_ON
    const base = interpolateColor(channelProgress.value, [0, 1], [offColor, onColor])
    return {
      backgroundColor: interpolateColor(savingProgress.value, [0, 1], [base, CHANNEL_SAVING]),
    }
  })

  const knobPositionStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: positionProgress.value * travel }],
  }))

  const knobColorStyle = useAnimatedStyle(() => {
    if (disabled && isLight) {
      return {
        backgroundColor: interpolateColor(knobColorProgress.value, [0, 1], [KNOB_DISABLED_OFF_FILL, KNOB_DISABLED_ON]),
        borderColor: interpolateColor(knobColorProgress.value, [0, 1], [KNOB_DISABLED_OFF_RING, KNOB_DISABLED_ON]),
        borderWidth: KNOB_RING_WIDTH,
      }
    }
    if (disabled) {
      return { backgroundColor: KNOB_DISABLED, borderColor: KNOB_DISABLED, borderWidth: KNOB_RING_WIDTH }
    }
    return {
      backgroundColor: interpolateColor(knobColorProgress.value, [0, 1], [KNOB_OFF, KNOB_ON]),
      borderColor: interpolateColor(knobColorProgress.value, [0, 1], [KNOB_OFF_RING, KNOB_ON]),
      borderWidth: KNOB_RING_WIDTH,
    }
  })

  return { channelStyle, knobPositionStyle, knobColorStyle } as const
}
