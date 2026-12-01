export interface FdrItem {
  id: string
  p: number
}

export interface FdrResult {
  survivors: string[]
  qValues: Map<string, number>
}

export const benjaminiHochberg = (items: FdrItem[], q = 0.05): FdrResult => {
  const m = items.length
  if (m === 0) return { survivors: [], qValues: new Map() }

  const sorted = [...items].sort((a, b) => a.p - b.p)
  const adjusted = new Array<number>(m)
  let runningMin = 1
  for (let i = m - 1; i >= 0; i--) {
    const rank = i + 1
    runningMin = Math.min(runningMin, (m / rank) * sorted[i]!.p)
    adjusted[i] = Math.min(1, runningMin)
  }

  const qValues = new Map<string, number>()
  const survivors: string[] = []
  for (let i = 0; i < m; i++) {
    const qValue = adjusted[i]!
    qValues.set(sorted[i]!.id, qValue)
    if (qValue <= q) survivors.push(sorted[i]!.id)
  }

  return { survivors, qValues }
}
