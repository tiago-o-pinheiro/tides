const allIntegers = (values: readonly number[]): boolean => values.every((value) => Number.isInteger(value))

const pairwise = (a: readonly number[], b: readonly number[]): number => {
  let greater = 0
  let less = 0
  for (const x of a) {
    for (const y of b) {
      if (x > y) greater += 1
      else if (x < y) less += 1
    }
  }
  return (greater - less) / (a.length * b.length)
}

const counting = (a: readonly number[], b: readonly number[]): number => {
  const levels = [...new Set([...a, ...b])].sort((x, y) => x - y)
  const countA = new Map<number, number>()
  const countB = new Map<number, number>()
  for (const x of a) countA.set(x, (countA.get(x) ?? 0) + 1)
  for (const y of b) countB.set(y, (countB.get(y) ?? 0) + 1)
  let belowB = 0
  let greater = 0
  let less = 0
  for (const level of levels) {
    const ca = countA.get(level) ?? 0
    const cb = countB.get(level) ?? 0
    greater += ca * belowB
    less += ca * (b.length - belowB - cb)
    belowB += cb
  }
  return (greater - less) / (a.length * b.length)
}

export const cliffsDelta = (a: readonly number[], b: readonly number[]): number => {
  if (a.length === 0 || b.length === 0) return 0
  return allIntegers(a) && allIntegers(b) ? counting(a, b) : pairwise(a, b)
}

export const cliffsDeltaPairwise = pairwise
