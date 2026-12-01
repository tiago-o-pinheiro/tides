import type { SupportedLocale } from '@tides/translations'

type WhenWords = {
  today: string
  yesterday: string
  dayBeforeYesterday: string
  daysAgo: (days: number) => string
  lastWeekday: readonly [string, string, string, string, string, string, string]
  aWeekAgo: string
  twoWeeksAgo: string
  threeWeeksAgo: string
  aMonthAgo: string
  overAMonthAgo: string
}

const WHEN_WORDS: Record<SupportedLocale, WhenWords> = {
  es: {
    today: 'hoy',
    yesterday: 'ayer',
    dayBeforeYesterday: 'anteayer',
    daysAgo: (days) => `hace ${days} días`,
    lastWeekday: [
      'el domingo pasado',
      'el lunes pasado',
      'el martes pasado',
      'el miércoles pasado',
      'el jueves pasado',
      'el viernes pasado',
      'el sábado pasado',
    ],
    aWeekAgo: 'hace una semana',
    twoWeeksAgo: 'hace dos semanas',
    threeWeeksAgo: 'hace tres semanas',
    aMonthAgo: 'hace un mes',
    overAMonthAgo: 'hace más de un mes',
  },
  'pt-br': {
    today: 'hoje',
    yesterday: 'ontem',
    dayBeforeYesterday: 'anteontem',
    daysAgo: (days) => `há ${days} dias`,
    lastWeekday: [
      'no domingo passado',
      'na segunda passada',
      'na terça passada',
      'na quarta passada',
      'na quinta passada',
      'na sexta passada',
      'no sábado passado',
    ],
    aWeekAgo: 'há uma semana',
    twoWeeksAgo: 'há duas semanas',
    threeWeeksAgo: 'há três semanas',
    aMonthAgo: 'há um mês',
    overAMonthAgo: 'há mais de um mês',
  },
  en: {
    today: 'earlier today',
    yesterday: 'yesterday',
    dayBeforeYesterday: 'the day before yesterday',
    daysAgo: (days) => `${days} days ago`,
    lastWeekday: [
      'last Sunday',
      'last Monday',
      'last Tuesday',
      'last Wednesday',
      'last Thursday',
      'last Friday',
      'last Saturday',
    ],
    aWeekAgo: 'a week ago',
    twoWeeksAgo: 'two weeks ago',
    threeWeeksAgo: 'three weeks ago',
    aMonthAgo: 'a month ago',
    overAMonthAgo: 'more than a month ago',
  },
}

export const readingWhenWords = (
  daysAgo: number,
  weekday: number,
  locale: SupportedLocale,
): string => {
  const words = WHEN_WORDS[locale]
  if (daysAgo <= 0) return words.today
  if (daysAgo === 1) return words.yesterday
  if (daysAgo === 2) return words.dayBeforeYesterday
  if (daysAgo <= 6) return words.daysAgo(daysAgo)
  if (daysAgo === 7) return words.lastWeekday[((weekday % 7) + 7) % 7] ?? words.aWeekAgo
  if (daysAgo <= 10) return words.aWeekAgo
  if (daysAgo <= 17) return words.twoWeeksAgo
  if (daysAgo <= 24) return words.threeWeeksAgo
  if (daysAgo <= 45) return words.aMonthAgo
  return words.overAMonthAgo
}
