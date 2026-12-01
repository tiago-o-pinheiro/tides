const DWELL_BASE_MS = 1800
const DWELL_PER_CHARACTER_MS = 28
const DWELL_MIN_MS = 2200
const DWELL_MAX_MS = 4800

export const computeVisibleMs = (charCount: number): number =>
  Math.max(DWELL_MIN_MS, Math.min(DWELL_MAX_MS, DWELL_BASE_MS + charCount * DWELL_PER_CHARACTER_MS))
