import { type Models } from '@tides/models'

const DAY_KEY = /^(\d{4})-(\d{2})-(\d{2})$/

export const dateOfRow = (row: Pick<Models.LabelPageRow, 'localDayKey' | 'capturedAt'>): Date => {
  const match = row.localDayKey === null ? null : DAY_KEY.exec(row.localDayKey)
  if (match === null) return new Date(row.capturedAt)
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}
