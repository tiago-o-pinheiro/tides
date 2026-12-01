import { useCallback, useEffect, useState } from 'react'
import { popoverAlignment, type PopoverAlignment } from '../popover-alignment'

export const useDefinitionPopover = () => {
  const [alignment, setAlignment] = useState<PopoverAlignment | null>(null)

  const show = useCallback((anchor: Element) => {
    setAlignment(popoverAlignment(anchor.getBoundingClientRect(), window.innerWidth))
  }, [])
  const hide = useCallback(() => setAlignment(null), [])

  useEffect(() => {
    if (alignment === null) return
    const hideOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAlignment(null)
    }
    document.addEventListener('keydown', hideOnEscape)
    return () => document.removeEventListener('keydown', hideOnEscape)
  }, [alignment])

  return { alignment, show, hide } as const
}
