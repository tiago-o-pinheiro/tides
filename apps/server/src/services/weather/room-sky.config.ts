// Named exactly as `notice-week-and-room-spec.md` §6.3 and §6.4 name them, so a
// reader can put spec and code side by side.

export const CELL_DEGREES = 0.5
export const SAMPLE_CELLS_MAX = 40

// LOCKED at 30 by Tiago (2026-08-26), on the legal read's recommendation over
// designer's 8. A no-lowering rule is attached: this value may not be reduced,
// including by a rename or a refactor that "restores" an earlier number — that
// is precisely how it silently became 8 once already. Raising it is fine;
// lowering it needs Tiago.
export const MIN_LOCATED_USERS = 30
// The load-bearing floor. With every located user in one city, "most of Tides
// is under a clear sky" says room and means here.
export const MIN_DISTINCT_CELLS = 3
export const MIN_COVERAGE = 0.7

export const CLEAR_CLOUD_COVER_PCT = 35
export const MOST_SHARE = 0.6
export const HALF_SHARE = 0.4
