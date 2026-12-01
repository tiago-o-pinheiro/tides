/**
 * The weekly reflection runs on the deep model and carries a whole week of reflections.
 * Before the 5,000-character trial its worst case was seven reflections of 500; this
 * budget holds it there. A week that fits is read whole, otherwise every reflection gets
 * an equal share and only those longer than it are shortened. Raising the budget is a
 * spend decision for Tiago, not a tuning knob.
 */
export const WEEKLY_REFLECTIONS_CHAR_BUDGET = 3500

const EXCERPT_MARK = '…'

const isHighSurrogate = (code: number): boolean => code >= 0xd800 && code <= 0xdbff

const excerpt = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text
  const room = Math.max(0, maxLength - EXCERPT_MARK.length)
  const lastWordBreak = text.slice(0, room + 1).search(/\s\S*$/)
  let cut = lastWordBreak > room / 2 ? lastWordBreak : room
  if (cut > 0 && isHighSurrogate(text.charCodeAt(cut - 1))) cut -= 1
  return `${text.slice(0, cut).trimEnd()}${EXCERPT_MARK}`
}

const equalShare = (lengths: readonly number[], budget: number): number => {
  const ascending = [...lengths].sort((left, right) => left - right)
  let remaining = budget
  for (let index = 0; index < ascending.length; index += 1) {
    const share = Math.floor(remaining / (ascending.length - index))
    const length = ascending[index] ?? 0
    if (length > share) return share
    remaining -= length
  }
  return Number.POSITIVE_INFINITY
}

export const fitReflectionsToBudget = (
  reflections: readonly string[],
  budget: number = WEEKLY_REFLECTIONS_CHAR_BUDGET,
): string[] => {
  const share = equalShare(
    reflections.map((reflection) => reflection.length),
    budget,
  )
  return reflections.map((reflection) => excerpt(reflection, share))
}
