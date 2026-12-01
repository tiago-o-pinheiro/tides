export const MAX_DETENTS_PER_FLING = 12
export const FLING_VELOCITY_THRESHOLD = 0.35
export const VELOCITY_TO_DETENTS = 4

const clampInt = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value))

export const isFling = (velocityY: number): boolean =>
  Math.abs(velocityY) >= FLING_VELOCITY_THRESHOLD

export const computeStepTargetIdx = (
  currentIdx: number,
  delta: number,
  length: number,
): number => clampInt(currentIdx + delta, 0, Math.max(0, length - 1))

export const computeFlingTargetIdx = ({
  directionalVelocity,
  dragStartIdx,
  length,
}: {
  directionalVelocity: number
  dragStartIdx: number
  length: number
}): number => {
  const detents = Math.round(directionalVelocity * VELOCITY_TO_DETENTS)
  const boundedDelta = clampInt(detents, -MAX_DETENTS_PER_FLING, MAX_DETENTS_PER_FLING)
  return clampInt(dragStartIdx + boundedDelta, 0, Math.max(0, length - 1))
}
