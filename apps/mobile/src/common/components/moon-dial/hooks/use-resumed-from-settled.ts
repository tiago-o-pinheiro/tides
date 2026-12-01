import { useState } from 'react'

export const useResumedFromSettled = (settled: boolean): boolean => {
  const [previouslySettled, setPreviouslySettled] = useState(settled)
  const [resumed, setResumed] = useState(false)

  if (previouslySettled !== settled) {
    setPreviouslySettled(settled)
    if (previouslySettled && !settled) setResumed(true)
  }

  return resumed
}
