import { averageRanks, pearson } from './ranks'

export type PartialControl = number[] | { sin: number[]; cos: number[] }

const COLLINEARITY_TOLERANCE = 1e-8

const center = (values: number[]): number[] => {
  const mean = values.reduce((acc, v) => acc + v, 0) / values.length
  return values.map((v) => v - mean)
}

const dot = (a: number[], b: number[]): number => {
  let acc = 0
  for (let i = 0; i < a.length; i++) acc += a[i]! * b[i]!
  return acc
}

const projectOut = (vector: number[], basis: number[][]): number[] => {
  let residual = vector
  for (const direction of basis) {
    const coefficient = dot(residual, direction) / dot(direction, direction)
    residual = residual.map((v, i) => v - coefficient * direction[i]!)
  }
  return residual
}

const orthogonalBasis = (columns: number[][]): number[][] => {
  const basis: number[][] = []
  for (const column of columns) {
    const centered = center(column)
    const originalNorm = dot(centered, centered)
    if (originalNorm === 0) continue
    const residual = projectOut(centered, basis)
    if (dot(residual, residual) / originalNorm > COLLINEARITY_TOLERANCE) basis.push(residual)
  }
  return basis
}

export const partialSpearman = (
  x: number[],
  y: number[],
  z: PartialControl,
): number | null => {
  const n = x.length
  if (y.length !== n) return null
  const controlColumns = Array.isArray(z) ? [z] : [z.sin, z.cos]
  for (const column of controlColumns) if (column.length !== n) return null
  const minN = controlColumns.length + 3
  if (n < minN) return null
  const basis = orthogonalBasis(controlColumns.map(averageRanks))
  const residualX = projectOut(center(averageRanks(x)), basis)
  const residualY = projectOut(center(averageRanks(y)), basis)
  return pearson(residualX, residualY)
}
