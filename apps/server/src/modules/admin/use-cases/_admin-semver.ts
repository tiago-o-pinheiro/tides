export const ADMIN_CLIENT_ACTIVE_DAYS = 30

const semverParts = (version: string): number[] =>
  version.split('.').map((part) => Number.parseInt(part, 10) || 0)

export const compareSemverDesc = (left: string, right: string): number => {
  const a = semverParts(left)
  const b = semverParts(right)
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const difference = (b[index] ?? 0) - (a[index] ?? 0)
    if (difference !== 0) return difference
  }
  return 0
}

export const oldestPerPlatform = <T extends { platform: string; appVersion: string }>(
  rows: readonly T[],
): T[] => {
  const oldest = new Map<string, T>()
  for (const row of rows) {
    const current = oldest.get(row.platform)
    if (current === undefined || compareSemverDesc(row.appVersion, current.appVersion) > 0) {
      oldest.set(row.platform, row)
    }
  }
  return [...oldest.values()].sort((a, b) => a.platform.localeCompare(b.platform))
}
