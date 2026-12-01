export type AttachToInstantsOptions<T> = {
  readonly instants: readonly number[]
  readonly reach: number
  readonly timeOf: (item: T) => number
  readonly accept?: (item: T) => boolean
}

export type InstantAttachment<T> = {
  readonly instantIndex: number
  readonly item: T
  readonly distance: number
}

export const attachToInstants = <T>(items: readonly T[], options: AttachToInstantsOptions<T>): InstantAttachment<T>[] => {
  const { instants, reach, timeOf, accept } = options
  const byInstant = new Map<number, InstantAttachment<T>>()
  for (const item of items) {
    const time = timeOf(item)
    if (!Number.isFinite(time)) continue
    let nearestIndex = -1
    let nearestDistance = Infinity
    for (let index = 0; index < instants.length; index++) {
      const instant = instants[index]
      if (instant === undefined || !Number.isFinite(instant)) continue
      const distance = Math.abs(time - instant)
      if (distance < nearestDistance) {
        nearestDistance = distance
        nearestIndex = index
      }
    }
    if (nearestIndex < 0 || nearestDistance > reach) continue
    if (accept !== undefined && !accept(item)) continue
    const held = byInstant.get(nearestIndex)
    if (held === undefined || nearestDistance < held.distance) {
      byInstant.set(nearestIndex, { instantIndex: nearestIndex, item, distance: nearestDistance })
    }
  }
  return [...byInstant.values()].sort((a, b) => a.instantIndex - b.instantIndex)
}
