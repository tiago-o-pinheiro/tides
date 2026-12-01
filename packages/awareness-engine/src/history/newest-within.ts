export type NewestWithinOptions<T> = {
  readonly ageOf: (item: T) => number
  readonly minAge?: number
  readonly maxAge?: number
  readonly limit?: number
  readonly accept?: (item: T) => boolean
}

export const newestWithin = <T>(items: readonly T[], options: NewestWithinOptions<T>): T[] => {
  const { ageOf, minAge = -Infinity, maxAge = Infinity, limit = Infinity, accept } = options
  const aged: { readonly item: T; readonly age: number }[] = []
  for (const item of items) {
    const age = ageOf(item)
    if (Number.isFinite(age)) aged.push({ item, age })
  }
  aged.sort((a, b) => a.age - b.age)
  const held: T[] = []
  for (const { item, age } of aged) {
    if (held.length >= limit) break
    if (age < minAge) continue
    if (age > maxAge) break
    if (accept !== undefined && !accept(item)) continue
    held.push(item)
  }
  return held
}

export const findPrevious = <T>(items: readonly T[], options: NewestWithinOptions<T>): T | null =>
  newestWithin(items, { ...options, limit: 1 })[0] ?? null
