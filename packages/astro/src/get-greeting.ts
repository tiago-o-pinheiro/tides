import { getTimeOfDay } from './get-time-of-day'

type GreetingCopy = {
  morning: string
  afternoon: string
  evening: string
  night: string
}

export const getGreeting = (date: Date, copy: GreetingCopy): string => {
  const time = getTimeOfDay(date)
  if (time === 'noon') return copy.afternoon
  return copy[time]
}
