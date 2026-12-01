import { useRef, type PointerEvent } from 'react'
import { dialGeometry } from '@/core/theme'
import { scrubbedSlot, slotFromOffset } from '../../lib/bead-scrub'

type Options = {
  selectedSlot: number
  onSelect: (slot: number) => void
}

type ScrubStart = { readonly pointerX: number; readonly slot: number }

export const useBeadScrub = ({ selectedSlot, onSelect }: Options) => {
  const scrubStart = useRef<ScrubStart | null>(null)

  const onPointerDown = (event: PointerEvent<HTMLElement>) => {
    const track = event.currentTarget.getBoundingClientRect()
    const slot = slotFromOffset(event.clientX - track.left, dialGeometry.beadCell, dialGeometry.beadCount)
    scrubStart.current = { pointerX: event.clientX, slot }
    event.currentTarget.setPointerCapture(event.pointerId)
    if (slot !== selectedSlot) onSelect(slot)
  }

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    const start = scrubStart.current
    if (start === null) return
    const slot = scrubbedSlot(
      start.slot,
      event.clientX - start.pointerX,
      dialGeometry.scrubStepPx,
      dialGeometry.beadCount,
    )
    if (slot !== selectedSlot) onSelect(slot)
  }

  const onPointerEnd = () => {
    scrubStart.current = null
  }

  return { onPointerDown, onPointerMove, onPointerUp: onPointerEnd, onPointerCancel: onPointerEnd } as const
}
