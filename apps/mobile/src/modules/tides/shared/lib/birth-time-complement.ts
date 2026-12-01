export const DEFAULT_HOUR = 9
export const DEFAULT_MINUTE = 30

export type TimeUpdate = { hour?: number; minute?: number }

export const planHourChange = (
  minute: number | null,
  displayMinute: number,
  next: number,
): TimeUpdate => {
  const update: TimeUpdate = { hour: next }
  if (minute === null) update.minute = displayMinute
  return update
}

export const planMinuteChange = (
  hour: number | null,
  displayHour: number,
  next: number,
): TimeUpdate => {
  const update: TimeUpdate = { minute: next }
  if (hour === null) update.hour = displayHour
  return update
}
