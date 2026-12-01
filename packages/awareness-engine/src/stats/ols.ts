export const solveLinearSystem = (matrix: number[][], rhs: number[]): number[] | null => {
  const n = rhs.length
  const augmented = matrix.map((row, i) => [...row, rhs[i]!])
  for (let col = 0; col < n; col++) {
    let pivot = col
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(augmented[row]![col]!) > Math.abs(augmented[pivot]![col]!)) pivot = row
    }
    if (Math.abs(augmented[pivot]![col]!) < 1e-12) return null
    const swap = augmented[col]!
    augmented[col] = augmented[pivot]!
    augmented[pivot] = swap
    const pivotRow = augmented[col]!
    for (let row = 0; row < n; row++) {
      if (row === col) continue
      const factor = augmented[row]![col]! / pivotRow[col]!
      for (let c = col; c <= n; c++) augmented[row]![c]! -= factor * pivotRow[c]!
    }
  }
  return augmented.map((row, i) => row[n]! / row[i]!)
}

export const olsFit = (y: number[], predictors: number[][]): number[] | null => {
  const n = y.length
  for (const column of predictors) if (column.length !== n) return null
  const columns = [new Array<number>(n).fill(1), ...predictors]
  const k = columns.length
  if (n < k + 1) return null
  const normal: number[][] = Array.from({ length: k }, () => new Array<number>(k).fill(0))
  const moment = new Array<number>(k).fill(0)
  for (let a = 0; a < k; a++) {
    for (let b = a; b < k; b++) {
      let acc = 0
      for (let t = 0; t < n; t++) acc += columns[a]![t]! * columns[b]![t]!
      normal[a]![b] = acc
      normal[b]![a] = acc
    }
    let momentAcc = 0
    for (let t = 0; t < n; t++) momentAcc += columns[a]![t]! * y[t]!
    moment[a] = momentAcc
  }
  return solveLinearSystem(normal, moment)
}

export const olsResiduals = (y: number[], predictors: number[][]): number[] | null => {
  const n = y.length
  const coefficients = olsFit(y, predictors)
  if (!coefficients) return null
  const columns = [new Array<number>(n).fill(1), ...predictors]
  const residuals = new Array<number>(n)
  for (let t = 0; t < n; t++) {
    let fitted = 0
    for (let c = 0; c < columns.length; c++) fitted += coefficients[c]! * columns[c]![t]!
    residuals[t] = y[t]! - fitted
  }
  return residuals
}
