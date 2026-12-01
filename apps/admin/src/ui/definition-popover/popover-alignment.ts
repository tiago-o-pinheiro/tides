export type PopoverAlignment = 'start' | 'end' | 'center'

const POPOVER_WIDTH_TOKEN = '--popover-width'
const VIEWPORT_MARGIN_TOKEN = '--space-4'

const tokenPixels = (token: string): number => {
  if (typeof window === 'undefined') return 0
  return Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue(token)) || 0
}

export const choosePopoverAlignment = (
  anchor: Pick<DOMRect, 'left' | 'right'>,
  viewportWidth: number,
  popoverWidth: number,
  margin: number,
): PopoverAlignment => {
  const width = Math.min(popoverWidth, viewportWidth - 2 * margin)
  if (anchor.left + width <= viewportWidth - margin) return 'start'
  if (anchor.right - width >= margin) return 'end'
  return 'center'
}

export const popoverAlignment = (anchor: DOMRect, viewportWidth: number): PopoverAlignment =>
  choosePopoverAlignment(
    anchor,
    viewportWidth,
    tokenPixels(POPOVER_WIDTH_TOKEN),
    tokenPixels(VIEWPORT_MARGIN_TOKEN),
  )
