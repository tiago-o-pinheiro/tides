import { useRef, useState } from 'react'

type UseHeldFlipGuardArgs = {
  heldRaw: boolean
  selectionActive: boolean
}

type UseHeldFlipGuardResult = {
  held: boolean
  releaseHeldDefer: () => void
}

export const useHeldFlipGuard = ({
  heldRaw,
  selectionActive,
}: UseHeldFlipGuardArgs): UseHeldFlipGuardResult => {
  const [held, setHeld] = useState(heldRaw)
  const prevHeldRaw = useRef(heldRaw)
  const deferred = useRef(false)
  const armed = useRef(false)

  if (heldRaw !== prevHeldRaw.current) {
    prevHeldRaw.current = heldRaw
    if (!heldRaw) {
      deferred.current = false
      if (held) setHeld(false)
    } else if (selectionActive && !armed.current) {
      deferred.current = true
    } else {
      deferred.current = false
      if (!held) setHeld(true)
    }
    armed.current = false
  }

  const releaseHeldDefer = () => {
    if (deferred.current) {
      deferred.current = false
      setHeld(true)
      return
    }
    armed.current = true
  }

  return { held, releaseHeldDefer }
}
