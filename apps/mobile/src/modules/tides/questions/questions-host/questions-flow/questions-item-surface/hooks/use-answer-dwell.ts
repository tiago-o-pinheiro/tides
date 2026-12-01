import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { duration } from '@tides/styleguide'

type UseAnswerDwellArgs = {
  itemId: string
  answerDwellingRef: RefObject<boolean>
  onChoose: (optionId: string) => void
  onPass: () => void
  onBack: () => void
}

type Dwell = {
  itemId: string
  optionId: string | null
}

export const useAnswerDwell = ({
  itemId,
  answerDwellingRef,
  onChoose,
  onPass,
  onBack,
}: UseAnswerDwellArgs) => {
  const [dwell, setDwell] = useState<Dwell | null>(null)
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(
    () => () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current)
    },
    [],
  )

  // The surface instance survives the exchange into the next item, so a dwell
  // left behind by the item before must never read as this item's answer.
  const dwelling = dwell !== null && dwell.itemId === itemId ? dwell : null

  // Android's hardware back is wired above this surface and has to be held by
  // the same dwell the on-screen back is, or back reads as forward. Only a
  // surface that is dwelling ever writes here, so the instance leaving an
  // exchange cannot clear the arriving one's hold.
  useEffect(() => {
    if (!dwelling) return
    answerDwellingRef.current = true
    return () => {
      answerDwellingRef.current = false
    }
  }, [dwelling, answerDwellingRef])

  const hold = useCallback(
    (optionId: string | null, advance: () => void) => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current)
      setDwell({ itemId, optionId })
      advanceTimer.current = setTimeout(() => {
        advanceTimer.current = null
        setDwell(null)
        advance()
      }, duration.slow)
    },
    [itemId],
  )

  const choose = useCallback(
    (optionId: string) => {
      if (dwelling) return
      hold(optionId, () => onChoose(optionId))
    },
    [dwelling, hold, onChoose],
  )

  const pass = useCallback(() => {
    if (dwelling) return
    hold(null, onPass)
  }, [dwelling, hold, onPass])

  const back = useCallback(() => {
    if (dwelling) return
    onBack()
  }, [dwelling, onBack])

  return {
    litOptionId: dwelling ? dwelling.optionId : null,
    choose,
    pass,
    back,
  } as const
}
