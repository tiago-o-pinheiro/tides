import { useCallback, useState } from 'react'
import { type NativeSyntheticEvent, type TextLayoutEventData } from 'react-native'

const TRAILING_WHITESPACE = /\s+$/

type UseWordsClampArgs = {
  wholeUpTo: number
}

const sameLines = (current: readonly string[] | null, next: readonly string[]): boolean =>
  current !== null && current.length === next.length && current.every((line, index) => line === next[index])

export const useWordsClamp = ({ wholeUpTo }: UseWordsClampArgs) => {
  const [lines, setLines] = useState<readonly string[] | null>(null)

  const handleTextLayout = useCallback((event: NativeSyntheticEvent<TextLayoutEventData>) => {
    const measured = event.nativeEvent.lines.map((line) => line.text.replace(TRAILING_WHITESPACE, ''))
    setLines((current) => (sameLines(current, measured) ? current : measured))
  }, [])

  const clamps = lines !== null && lines.length > wholeUpTo

  return { lines, clamps, handleTextLayout } as const
}
