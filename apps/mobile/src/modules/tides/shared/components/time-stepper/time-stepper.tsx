import { View } from 'react-native'
import Animated from 'react-native-reanimated'
import { QuietAction, Stepper } from '@tides/ui'
import { DEFAULT_HOUR, DEFAULT_MINUTE } from '../../lib'
import { useTimeStepper } from './hooks/use-time-stepper'
import { styles } from './styles'

export type TimeStepperProps = {
  hour: number | null
  minute: number | null
  onChangeHour: (h: number) => void
  onChangeMinute: (m: number) => void
  onClear: () => void
  hourLabel: string
  minuteLabel: string
  clearLabel: string
}

export const TimeStepper = ({
  hour,
  minute,
  onChangeHour,
  onChangeMinute,
  onClear,
  hourLabel,
  minuteLabel,
  clearLabel,
}: TimeStepperProps) => {
  const { settleStyle, hidesClear, handleHourChange, handleMinuteChange } = useTimeStepper({
    hour,
    minute,
    onChangeHour,
    onChangeMinute,
  })
  const isUnset = hour === null && minute === null

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.units, settleStyle]}>
        <Stepper
          label={hourLabel}
          accessibilityLabel={hourLabel}
          value={hour ?? DEFAULT_HOUR}
          unset={isUnset}
          min={0}
          max={23}
          onChange={handleHourChange}
        />
        <Stepper
          label={minuteLabel}
          accessibilityLabel={minuteLabel}
          value={minute ?? DEFAULT_MINUTE}
          unset={isUnset}
          min={0}
          max={59}
          onChange={handleMinuteChange}
        />
      </Animated.View>
      <View
        style={[styles.clearWrap, hidesClear ? styles.clearHidden : null]}
        accessibilityElementsHidden={hidesClear}
        importantForAccessibility={hidesClear ? 'no-hide-descendants' : 'auto'}
        pointerEvents={hidesClear ? 'none' : 'auto'}
      >
        <QuietAction tone="tertiary" label={clearLabel} onPress={onClear} disabled={hidesClear} />
      </View>
    </View>
  )
}
