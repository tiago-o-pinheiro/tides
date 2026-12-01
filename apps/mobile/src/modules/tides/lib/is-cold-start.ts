export const MATURITY_PROXY_DAYS = 90
export const MATURITY_PROXY_ENTRIES = 60

const DAY_MS = 86_400_000

export const accountAgeDays = (createdAt: string, now: Date): number => {
  const createdAtMs = Date.parse(createdAt)
  if (Number.isNaN(createdAtMs)) return 0
  return Math.max(0, (now.getTime() - createdAtMs) / DAY_MS)
}

type IsColdStartInput = {
  patternPresent: boolean
  accountAgeDays: number
  cachedEntryCount: number
}

export const isColdStart = ({
  patternPresent,
  accountAgeDays,
  cachedEntryCount,
}: IsColdStartInput): boolean =>
  !patternPresent &&
  (accountAgeDays < MATURITY_PROXY_DAYS || cachedEntryCount < MATURITY_PROXY_ENTRIES)
