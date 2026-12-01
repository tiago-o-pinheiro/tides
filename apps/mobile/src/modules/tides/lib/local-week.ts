export type LocalWeek = { weekStart: Date; weekEnd: Date }

export const currentLocalWeek = (now: Date): LocalWeek => {
  const weekStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const mondayIndex = (weekStart.getDay() + 6) % 7
  weekStart.setDate(weekStart.getDate() - mondayIndex)
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekStart.getDate() + 7)
  return { weekStart, weekEnd }
}

export const localWeekKey = (weekStart: Date): string => {
  const year = weekStart.getFullYear()
  const month = `${weekStart.getMonth() + 1}`.padStart(2, '0')
  const day = `${weekStart.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/

export const weekKeyFromIso = (iso: string | null | undefined, now: Date): string => {
  if (iso != null && DATE_KEY.test(iso)) return iso
  const parsed = iso == null ? now : new Date(iso)
  const instant = Number.isNaN(parsed.getTime()) ? now : parsed
  return localWeekKey(currentLocalWeek(instant).weekStart)
}

export const inclusiveLocalWeek = ({ weekStart, weekEnd }: LocalWeek): LocalWeek => {
  const lastDay = new Date(weekEnd)
  lastDay.setDate(lastDay.getDate() - 1)
  return { weekStart, weekEnd: lastDay }
}
