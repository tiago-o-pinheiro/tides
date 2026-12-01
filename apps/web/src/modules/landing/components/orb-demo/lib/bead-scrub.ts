export const clampSlot = (slot: number, count: number): number =>
  Math.max(0, Math.min(count - 1, slot))

export const slotFromOffset = (offsetX: number, cell: number, count: number): number =>
  clampSlot(Math.floor(offsetX / cell), count)

export const scrubbedSlot = (
  startSlot: number,
  travelX: number,
  stepPx: number,
  count: number,
): number => clampSlot(Math.round(startSlot + travelX / stepPx), count)

export const beadOpacity = (
  slot: number,
  selectedSlot: number,
  falloff: number,
  floor: number,
): number => (slot === selectedSlot ? 1 : Math.max(floor, 1 - Math.abs(selectedSlot - slot) * falloff))
