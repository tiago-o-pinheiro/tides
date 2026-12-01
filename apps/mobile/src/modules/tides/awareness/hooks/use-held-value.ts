import { useRef } from 'react'

export const useHeldValue = <T>(value: T, held: boolean): T => {
  const shown = useRef(value)
  if (!held) shown.current = value
  return shown.current
}
