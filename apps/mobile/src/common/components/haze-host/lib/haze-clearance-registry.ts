export type HazeClearanceRegistry = {
  readonly place: (owner: string, clearance: number) => void
  readonly release: (owner: string) => void
}

export const createHazeClearanceRegistry = (
  onTopmostChange: (clearance: number | null) => void,
): HazeClearanceRegistry => {
  // A Map keeps insertion order: the owner placed last is the surface on top, and
  // re-placing an owner that is already there keeps its rank.
  const clearanceByOwner = new Map<string, number>()

  const publishTopmost = () => {
    let topmost: number | null = null
    for (const clearance of clearanceByOwner.values()) topmost = clearance
    onTopmostChange(topmost)
  }

  return {
    place: (owner, clearance) => {
      clearanceByOwner.set(owner, clearance)
      publishTopmost()
    },
    release: (owner) => {
      if (clearanceByOwner.delete(owner)) publishTopmost()
    },
  }
}
