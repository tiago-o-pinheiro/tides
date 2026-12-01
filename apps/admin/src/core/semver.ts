const partsOf = (version: string): number[] =>
  version.split('.').map((part) => Number.parseInt(part, 10) || 0)

export const compareVersionsNewestFirst = (left: string, right: string): number => {
  const a = partsOf(left)
  const b = partsOf(right)
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const difference = (b[index] ?? 0) - (a[index] ?? 0)
    if (difference !== 0) return difference
  }
  return 0
}

export const newestFirst = (versions: Iterable<string>): string[] =>
  [...new Set(versions)].sort(compareVersionsNewestFirst)

export const releasesBehind = (version: string, known: Iterable<string>): number =>
  newestFirst(known).filter((other) => compareVersionsNewestFirst(other, version) < 0).length
