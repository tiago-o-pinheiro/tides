import { useEffect, useRef } from 'react'
import { reducedMotion } from '../../../core/reduced-motion'

export const useFirstDraw = (hasData: boolean): boolean => {
  const drawn = useRef(false)

  useEffect(() => {
    if (hasData) drawn.current = true
  }, [hasData])

  return hasData && !drawn.current && !reducedMotion.matches()
}
