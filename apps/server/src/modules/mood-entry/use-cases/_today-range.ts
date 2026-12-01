// TODO: this rule is UTC-only. A user in Lisbon at 23:30 local sees today
// flip at midnight UTC, not at their local midnight. Per-user timezone is a
// later concern; the objective server rule is intentionally simple for now.
export const todayUtcRange = (now: Date = new Date()): { start: Date; end: Date } => {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  const end = new Date(start)
  end.setUTCDate(end.getUTCDate() + 1)
  return { start, end }
}
