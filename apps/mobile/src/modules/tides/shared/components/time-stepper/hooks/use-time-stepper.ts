import { useCallback } from 'react'
import { opacity } from '@tides/styleguide'
import { useDimSettle } from '../../../../../../common/hooks/use-dim-settle'
import {
  DEFAULT_HOUR,
  DEFAULT_MINUTE,
  planHourChange,
  planMinuteChange,
} from '../../../lib'
import { useTheme } from '@tides/ui/theme'

type UseTimeStepperArgs = {
  hour: number | null
  minute: number | null
  onChangeHour: (h: number) => void
  onChangeMinute: (m: number) => void
}

export const useTimeStepper = ({
  hour,
  minute,
  onChangeHour,
  onChangeMinute,
}: UseTimeStepperArgs) => {
  const { isLight: isLightTheme } = useTheme()
  const isUnset = hour === null && minute === null
  const settleStyle = useDimSettle(isUnset && !isLightTheme, opacity.unset)
  const hidesClear = isUnset && isLightTheme

  const handleHourChange = useCallback(
    (next: number) => {
      const plan = planHourChange(minute, DEFAULT_MINUTE, next)
      if (plan.hour !== undefined) onChangeHour(plan.hour)
      if (plan.minute !== undefined) onChangeMinute(plan.minute)
    },
    [minute, onChangeHour, onChangeMinute],
  )

  const handleMinuteChange = useCallback(
    (next: number) => {
      const plan = planMinuteChange(hour, DEFAULT_HOUR, next)
      if (plan.minute !== undefined) onChangeMinute(plan.minute)
      if (plan.hour !== undefined) onChangeHour(plan.hour)
    },
    [hour, onChangeHour, onChangeMinute],
  )

  return { settleStyle, hidesClear, handleHourChange, handleMinuteChange } as const
}
