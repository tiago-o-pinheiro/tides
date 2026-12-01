import type { Models } from '@tides/models'
import { countNoun } from '../../core/format'
import { hiddenBucketsNote, sumShown } from '../../ui/suppressed-value'
import { fullWeeks } from './engagement-text'

export const weeklyTotalText = (
  weeks: readonly Models.AdminSuppressibleWeek[],
  unit: { one: string; other: string },
): string => {
  const shown = sumShown(fullWeeks(weeks).map((week) => week.value))
  const total = `${countNoun(shown.total, unit.one, unit.other)} in the weeks shown.`
  const hidden = hiddenBucketsNote(shown.hiddenCount, { one: 'week', other: 'weeks' })
  return hidden === null ? total : `${total} ${hidden}`
}

export const allWeeksEmpty = (weeks: readonly Models.AdminSuppressibleWeek[]): boolean =>
  fullWeeks(weeks).every((week) => !week.value.suppressed && week.value.count === 0)
