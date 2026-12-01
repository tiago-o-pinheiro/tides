export type BackfillCandidate = {
  id: string
  reflection: string
  safetyFlag: boolean
}

export const qualifiesForScreening = (row: BackfillCandidate): boolean =>
  row.safetyFlag !== true && row.reflection.trim().length > 0

export const selectRowsToScreen = (rows: BackfillCandidate[]): BackfillCandidate[] =>
  rows.filter(qualifiesForScreening)

export const flaggedUpdateFor = (
  row: BackfillCandidate,
  flagged: boolean,
): { where: { id: string }; data: { safetyFlag: true } } | null =>
  flagged ? { where: { id: row.id }, data: { safetyFlag: true } } : null
