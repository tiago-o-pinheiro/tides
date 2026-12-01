import type { SkyNoteCopy } from './types'

export type LunationEvent = 'new' | 'full'

export const lunationCopy: Record<LunationEvent, readonly SkyNoteCopy[]> = {
  new: [
    {
      en: "Today is a new moon in ${moonSign}.",
      es: "Hoy hay luna nueva en ${moonSign}.",
      'pt-br': "Hoje há lua nova em ${moonSign}.",
    },
    {
      en: "The new moon is in ${moonSign} today.",
      es: "Hoy hay luna nueva en ${moonSign}: empieza otro ciclo.",
      'pt-br': "A lua nova acontece em ${moonSign} hoje.",
    },
    {
      en: "Today the moon begins a new cycle in ${moonSign}.",
      es: "Luna nueva en ${moonSign}: la luna se alinea con el Sol.",
      'pt-br': "O ciclo lunar recomeça em ${moonSign} hoje.",
    },
  ],
  full: [
    {
      en: "Today is a full moon in ${moonSign}.",
      es: "Hoy hay luna llena en ${moonSign}.",
      'pt-br': "Hoje há lua cheia em ${moonSign}.",
    },
    {
      en: "The full moon is in ${moonSign} today.",
      es: "La luna está frente al Sol: luna llena en ${moonSign}.",
      'pt-br': "A lua cheia acontece em ${moonSign} hoje.",
    },
    {
      en: "The moon is full in ${moonSign} today.",
      es: "Hoy se alcanza la luna llena en ${moonSign}.",
      'pt-br': "O ciclo lunar chega à lua cheia em ${moonSign}.",
    },
  ],
}

export const lunationEclipseCopy: Record<LunationEvent, SkyNoteCopy> = {
  new: {
    en: "A solar eclipse happens with today's new moon.",
    es: "Hoy hay un eclipse solar durante la luna nueva.",
    'pt-br': "Hoje há um eclipse solar na lua nova.",
  },
  full: {
    en: "A lunar eclipse happens with today's full moon.",
    es: "Hoy hay un eclipse lunar durante la luna llena.",
    'pt-br': "Hoje há um eclipse lunar na lua cheia.",
  },
}

export const lunationCopySignFree: Record<LunationEvent, readonly SkyNoteCopy[]> = {
  new: [
    {
      en: "Today is a new moon.",
      es: 'Hoy hay luna nueva.',
      'pt-br': 'Hoje há lua nova.',
    },
    {
      en: "A new lunar cycle starts today.",
      es: 'Hoy comienza un nuevo ciclo lunar.',
      'pt-br': 'A lua nova marca o início de outro ciclo.',
    },
    {
      en: "The moon begins a new cycle today.",
      es: 'Hoy la luna está entre la Tierra y el Sol: es luna nueva.',
      'pt-br': 'O ciclo lunar recomeça hoje.',
    },
  ],
  full: [
    {
      en: "Today is a full moon.",
      es: 'Hoy hay luna llena.',
      'pt-br': 'Hoje há lua cheia.',
    },
    {
      en: "The moon reaches its full phase today.",
      es: 'Hoy la luna está frente al Sol: es luna llena.',
      'pt-br': 'A lua está cheia hoje.',
    },
    {
      en: "The moon is full today.",
      es: 'La luna llena llega hoy.',
      'pt-br': 'A lua cheia acontece hoje.',
    },
  ],
}

export const lunationAnticipationCopySignFree: Record<LunationEvent, readonly SkyNoteCopy[]> = {
  new: [
    {
      en: "Tomorrow is a new moon.",
      es: 'Mañana hay luna nueva y comienza otro ciclo lunar.',
      'pt-br': 'Amanhã há lua nova.',
    },
    {
      en: "A new lunar cycle starts tomorrow.",
      es: 'Mañana la luna y el Sol se alinean: será luna nueva.',
      'pt-br': 'A lua nova começa amanhã.',
    },
  ],
  full: [
    {
      en: "Tomorrow is a full moon.",
      es: 'Mañana hay luna llena.',
      'pt-br': 'Amanhã há lua cheia.',
    },
    {
      en: "The moon reaches its full phase tomorrow.",
      es: 'La luna alcanzará su fase llena mañana.',
      'pt-br': 'A lua fica cheia amanhã.',
    },
  ],
}

export const lunationAnticipationCopy: Record<LunationEvent, readonly SkyNoteCopy[]> = {
  new: [
    {
      en: "Tomorrow is a new moon in ${moonSign}.",
      es: "Mañana hay luna nueva en ${moonSign}.",
      'pt-br': "Amanhã há lua nova em ${moonSign}.",
    },
    {
      en: "The new moon in ${moonSign} is tomorrow.",
      es: "Mañana se alinean luna y Sol: luna nueva en ${moonSign}.",
      'pt-br': "A lua nova acontece amanhã em ${moonSign}.",
    },
  ],
  full: [
    {
      en: "Tomorrow is a full moon in ${moonSign}.",
      es: "Mañana hay luna llena en ${moonSign}.",
      'pt-br': "Amanhã há lua cheia em ${moonSign}.",
    },
    {
      en: "The full moon in ${moonSign} is tomorrow.",
      es: "La luna alcanzará su fase llena mañana en ${moonSign}.",
      'pt-br': "A lua cheia acontece amanhã em ${moonSign}.",
    },
  ],
}
