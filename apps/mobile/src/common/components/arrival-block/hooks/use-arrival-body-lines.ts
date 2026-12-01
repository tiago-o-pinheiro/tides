import { useCallback, useEffect, useRef, useState } from 'react'
import { type NativeSyntheticEvent, type TextLayoutEventData } from 'react-native'
import { sizes } from '@tides/styleguide'

const TRAILING_WHITESPACE = /\s+$/

const EMPTY_LINES: readonly string[] = []

export type ArrivalBodyStatus = 'measuring' | 'measured' | 'unmeasured'

const isSameMeasurement = (
  current: readonly string[] | null,
  next: readonly string[],
): boolean =>
  current !== null &&
  current.length === next.length &&
  current.every((line, index) => line === next[index])

export const useArrivalBodyLines = (body: string) => {
  const isEmpty = body.trim().length === 0
  const [lines, setLines] = useState<readonly string[] | null>(null)
  const [abandoned, setAbandoned] = useState(false)
  const abandonedRef = useRef(false)

  const hasMeasured = lines !== null

  useEffect(() => {
    if (isEmpty || hasMeasured) return

    const timer = setTimeout(() => {
      abandonedRef.current = true
      setAbandoned(true)
    }, sizes.arrival.measureTimeoutMs)

    return () => clearTimeout(timer)
  }, [isEmpty, hasMeasured])

  const handleTextLayout = useCallback(
    (event: NativeSyntheticEvent<TextLayoutEventData>) => {
      if (abandonedRef.current) return
      const measured = event.nativeEvent.lines.map((line) =>
        line.text.replace(TRAILING_WHITESPACE, ''),
      )
      setLines((current) => (isSameMeasurement(current, measured) ? current : measured))
    },
    [],
  )

  const status: ArrivalBodyStatus =
    isEmpty || hasMeasured ? 'measured' : abandoned ? 'unmeasured' : 'measuring'

  return { lines: lines ?? EMPTY_LINES, status, handleTextLayout } as const
}
