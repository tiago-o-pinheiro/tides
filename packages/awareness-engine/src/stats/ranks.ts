export const averageRanks = (values: number[]): number[] => {
  const n = values.length
  const order = values.map((value, index) => ({ value, index }))
  order.sort((a, b) => a.value - b.value)
  const ranks = new Array<number>(n)
  let i = 0
  while (i < n) {
    let j = i
    while (j + 1 < n && order[j + 1]!.value === order[i]!.value) j++
    const tiedRank = (i + j) / 2 + 1
    for (let k = i; k <= j; k++) ranks[order[k]!.index] = tiedRank
    i = j + 1
  }
  return ranks
}

export const pearson = (x: ArrayLike<number>, y: ArrayLike<number>): number | null => {
  const n = x.length
  if (n < 2 || y.length !== n) return null
  let sumX = 0
  let sumY = 0
  for (let i = 0; i < n; i++) {
    sumX += x[i]!
    sumY += y[i]!
  }
  const meanX = sumX / n
  const meanY = sumY / n
  let cross = 0
  let varX = 0
  let varY = 0
  for (let i = 0; i < n; i++) {
    const dx = x[i]! - meanX
    const dy = y[i]! - meanY
    cross += dx * dy
    varX += dx * dx
    varY += dy * dy
  }
  const denom = Math.sqrt(varX * varY)
  if (denom === 0) return null
  return cross / denom
}
