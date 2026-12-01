export type ClusterOptions<T> = {
  readonly timeOf: (item: T) => number
  readonly labelsOf: (item: T) => readonly string[]
}

export type LabelCluster<T> = {
  readonly members: T[]
  readonly labels: string[]
}

type WorkingCluster<T> = {
  readonly members: T[]
  readonly labels: Set<string>
  newestTime: number
}

export const clusterByLabelOverlap = <T>(items: readonly T[], options: ClusterOptions<T>): LabelCluster<T>[] => {
  const { timeOf, labelsOf } = options
  const timed: { readonly item: T; readonly time: number }[] = []
  for (const item of items) {
    const time = timeOf(item)
    if (Number.isFinite(time)) timed.push({ item, time })
  }
  timed.sort((a, b) => a.time - b.time)

  const clusters: WorkingCluster<T>[] = []
  for (const { item, time } of timed) {
    const labels = new Set(labelsOf(item).filter((label) => label.length > 0))
    let best: WorkingCluster<T> | null = null
    let bestShared = 0
    let bestNewest = -Infinity
    for (const cluster of clusters) {
      let shared = 0
      for (const label of labels) if (cluster.labels.has(label)) shared += 1
      if (shared === 0) continue
      if (shared > bestShared || (shared === bestShared && cluster.newestTime > bestNewest)) {
        best = cluster
        bestShared = shared
        bestNewest = cluster.newestTime
      }
    }
    if (best === null) {
      clusters.push({ members: [item], labels, newestTime: time })
      continue
    }
    best.members.push(item)
    for (const label of labels) best.labels.add(label)
    best.newestTime = time
  }

  return clusters
    .map((cluster) => ({ members: cluster.members, labels: [...cluster.labels].sort(), newestTime: cluster.newestTime }))
    .sort((a, b) => b.newestTime - a.newestTime)
    .map(({ members, labels }) => ({ members, labels }))
}
