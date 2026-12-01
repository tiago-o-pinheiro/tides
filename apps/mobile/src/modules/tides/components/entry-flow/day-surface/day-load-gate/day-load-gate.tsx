import { useEffect, useState, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { FadeOut } from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { duration, easing } from '@tides/styleguide'
import { useArrivalEntering } from '../../../../../../common/hooks/use-arrival-entering'
import { useReduceMotion } from '../../../../../../common/hooks/use-reduce-motion'
import { DayPageSkeleton } from '../../../day-page/day-page-skeleton'
import { useDayExtras } from '../../../day-page/hooks/use-day-extras'
import { useDayReading } from '../../../day-page/hooks/use-day-reading'
import { styles } from '../../compose-flow/styles'

type DayLoadGateProps = {
  entry: Models.MoodEntry | null
  backLabel: string
  onBack: () => void
  children: ReactNode
}

export const DayLoadGate = ({ entry, backLabel, onBack, children }: DayLoadGateProps) => {
  const reduceMotion = useReduceMotion()
  const [released, setReleased] = useState(false)
  const { settled: readingSettled } = useDayReading({ entry, safetyConcern: false, paused: released })
  const { settled: extrasSettled } = useDayExtras({
    entryId: released || entry === null ? null : entry.id,
    readingArrived: false,
  })
  const ready = entry !== null && readingSettled && extrasSettled
  const arrival = useArrivalEntering(ready)

  useEffect(() => {
    if (ready) setReleased(true)
  }, [ready])

  const leaving = reduceMotion ? undefined : FadeOut.duration(duration.normal).easing(easing.exit)

  return (
    <View style={styles.flow}>
      {ready ? (
        <Animated.View key="page" style={styles.flow} {...arrival}>
          {children}
        </Animated.View>
      ) : (
        <Animated.View key="skeleton" style={StyleSheet.absoluteFill} {...(leaving ? { exiting: leaving } : {})}>
          <DayPageSkeleton backLabel={backLabel} onBack={onBack} />
        </Animated.View>
      )}
    </View>
  )
}
