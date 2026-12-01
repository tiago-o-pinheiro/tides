const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/

const MINIMUM_YEARS = 16

// Read against birth data Tides already holds, and only ever to withhold the
// offer. A stored date is never requested for this reason, an absent one is
// never treated as an answer, and nothing anywhere tells the user the predicate
// exists (.claude/design/phase-7-questionnaire-spec.md §2.3, §18.26).
export const isUnderSixteen = (
  birthDate: string | null | undefined,
  now: Date = new Date(),
): boolean => {
  if (!birthDate) return false
  const parts = ISO_DATE_RE.exec(birthDate)
  if (!parts) return false
  const year = Number(parts[1])
  const month = Number(parts[2])
  const day = Number(parts[3])
  if (month < 1 || month > 12 || day < 1 || day > 31) return false
  const sixteenthBirthday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  sixteenthBirthday.setFullYear(sixteenthBirthday.getFullYear() - MINIMUM_YEARS)
  const born = new Date(2000, month - 1, day)
  born.setFullYear(year)
  if (Number.isNaN(born.getTime())) return false
  return born.getTime() > sixteenthBirthday.getTime()
}
