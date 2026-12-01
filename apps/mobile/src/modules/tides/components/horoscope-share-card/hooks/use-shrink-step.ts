import { useCallback, useEffect, useState } from 'react'
import type { NativeSyntheticEvent, TextLayoutEventData } from 'react-native'
import { SHRINK_LADDER_INITIAL_STATE, advanceShrinkLadder, type ShrinkLadderState } from '../shrink-ladder'

type UseShrinkStepArgs = {
  content: string
  steps: readonly number[]
  leadingRatio: number
  targetLines: number
  hardMaxLines: number
}

const ladderStateForContent = (content: string): ShrinkLadderState =>
  content.trim().length === 0
    ? { ...SHRINK_LADDER_INITIAL_STATE, settled: true }
    : SHRINK_LADDER_INITIAL_STATE

export const useShrinkStep = ({ content, steps, leadingRatio, targetLines, hardMaxLines }: UseShrinkStepArgs) => {
  const [ladder, setLadder] = useState(() => ladderStateForContent(content))

  useEffect(() => {
    setLadder(ladderStateForContent(content))
  }, [content])

  const handleTextLayout = useCallback(
    (event: NativeSyntheticEvent<TextLayoutEventData>) => {
      const measuredLines = event.nativeEvent.lines.length
      setLadder((current) => advanceShrinkLadder(current, measuredLines, steps.length, targetLines))
    },
    [steps.length, targetLines],
  )

  const fontSize = steps[ladder.stepIndex] ?? steps[0] ?? 0
  const lineHeight = Math.round(fontSize * leadingRatio)
  const numberOfLines = ladder.settled ? hardMaxLines : undefined

  return { fontSize, lineHeight, numberOfLines, handleTextLayout } as const
}
