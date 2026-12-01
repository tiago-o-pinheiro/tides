import { useMemo } from 'react'
import { type Models } from '@tides/models'
import { buildDiaryRows, type DiaryAnniversary } from './diary-rows'
import { toDiaryDay, type DiaryViewDeps } from './diary-day-view'
import { type DiaryNight } from './diary-night-view'

type UseDiaryRowsArgs = {
  entries: readonly Models.MoodEntry[]
  nights: readonly DiaryNight[]
  anniversary: DiaryAnniversary | null
  deps: DiaryViewDeps
}

export const useDiaryRows = ({ entries, nights, anniversary, deps }: UseDiaryRowsArgs) => {
  const days = useMemo(
    () => entries.map((entry) => toDiaryDay(entry, deps)),
    [entries, deps],
  )
  const rows = useMemo(
    () => buildDiaryRows({ days, nights, anniversary, currentYear: deps.now.getFullYear() }),
    [days, nights, anniversary, deps.now],
  )
  return { rows, hasDays: days.length > 0 } as const
}
