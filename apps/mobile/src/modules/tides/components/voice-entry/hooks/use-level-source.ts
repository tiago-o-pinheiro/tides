import { useCallback, useEffect } from 'react'
import { useSharedValue } from 'react-native-reanimated'

export const useLevelSource = (listening: boolean) => {
  const level = useSharedValue(0)

  const pushSample = useCallback(
    (value: number) => {
      level.value = value
    },
    [level],
  )

  useEffect(() => {
    if (!listening) level.value = 0
  }, [listening, level])

  return { level, pushSample } as const
}
