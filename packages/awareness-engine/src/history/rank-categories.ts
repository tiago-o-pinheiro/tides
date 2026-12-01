export type CategoryTally<C> = {
  readonly category: C
  readonly count: number
  readonly lastIndex: number
}

const sameValueZero = (a: unknown, b: unknown): boolean => a === b || (a !== a && b !== b)

export const rankCategories = <C>(sequence: readonly unknown[], categories: readonly C[]): CategoryTally<C>[] => {
  const tallies = categories.map((category, position) => ({ category, position, count: 0, lastIndex: -1 }))
  sequence.forEach((value, index) => {
    for (const tally of tallies) {
      if (!sameValueZero(tally.category, value)) continue
      tally.count += 1
      tally.lastIndex = index
    }
  })
  return tallies
    .sort((a, b) => b.count - a.count || b.lastIndex - a.lastIndex || a.position - b.position)
    .map(({ category, count, lastIndex }) => ({ category, count, lastIndex }))
}
