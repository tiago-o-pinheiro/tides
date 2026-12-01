import { type Models } from '@tides/models'
import { dateOfRow } from './row-date'

export type MonthSection = {
  key: string
  monthIndex: number
  year: number
  rows: Models.LabelPageRow[]
}

export const monthSectionsOf = (rows: readonly Models.LabelPageRow[]): MonthSection[] => {
  const sections: MonthSection[] = []
  for (const row of rows) {
    const date = dateOfRow(row)
    if (Number.isNaN(date.getTime())) continue
    const key = `${date.getFullYear()}-${date.getMonth()}`
    const last = sections[sections.length - 1]
    if (last !== undefined && last.key === key) last.rows.push(row)
    else sections.push({ key, monthIndex: date.getMonth(), year: date.getFullYear(), rows: [row] })
  }
  return sections
}
