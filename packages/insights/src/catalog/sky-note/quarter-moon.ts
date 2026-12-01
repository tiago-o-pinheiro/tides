import type { SkyNoteCopy } from './types'

export type MoonQuarter = 'first' | 'last'

export const quarterMoonCopy: Record<MoonQuarter, readonly SkyNoteCopy[]> = {
  first: [
    {
      en: "The first-quarter moon is in ${moonSign}.",
      es: "Hoy es cuarto creciente y la luna está en ${moonSign}.",
      'pt-br': "Hoje há quarto crescente em ${moonSign}.",
    },
    {
      en: "The half-lit moon grows toward full in ${moonSign}.",
      es: "La luna está a medio camino de llenarse, en ${moonSign}.",
      'pt-br': "A lua está pela metade e cresce em ${moonSign}.",
    },
    {
      en: "In ${moonSign}, the moon is half lit and growing.",
      es: "La luna crece en ${moonSign}; vemos la mitad iluminada.",
      'pt-br': "A lua cresce em ${moonSign}; metade está iluminada.",
    },
  ],
  last: [
    {
      en: "The last-quarter moon is in ${moonSign}.",
      es: "Hoy es cuarto menguante y la luna está en ${moonSign}.",
      'pt-br': "Hoje há quarto minguante em ${moonSign}.",
    },
    {
      en: "The half-lit moon wanes toward new in ${moonSign}.",
      es: "La luna mengua en ${moonSign}, camino de la luna nueva.",
      'pt-br': "A lua está pela metade e mingua em ${moonSign}.",
    },
    {
      en: "In ${moonSign}, the moon is half lit and waning.",
      es: "La luna mengua en ${moonSign}; vemos media luna.",
      'pt-br': "A lua mingua em ${moonSign}; metade está iluminada.",
    },
  ],
}

export const quarterMoonCopySignFree: Record<MoonQuarter, readonly SkyNoteCopy[]> = {
  first: [
    {
      en: "Today is the first-quarter moon.",
      es: 'Hoy es cuarto creciente; se acerca la luna llena.',
      'pt-br': 'Hoje há quarto crescente.',
    },
    {
      en: "The half-lit moon is growing toward full.",
      es: 'Vemos media luna iluminada; sigue creciendo.',
      'pt-br': 'Hoje vemos metade da lua iluminada, a caminho da fase cheia.',
    },
    {
      en: "The moon is half lit and growing.",
      es: 'Hoy vemos media luna; después vendrá la luna llena.',
      'pt-br': 'A lua está pela metade e continua crescendo.',
    },
  ],
  last: [
    {
      en: "Today is the last-quarter moon.",
      es: 'Hoy es cuarto menguante; se acerca la luna nueva.',
      'pt-br': 'Hoje há quarto minguante.',
    },
    {
      en: "The half-lit moon is waning toward new.",
      es: 'Vemos media luna iluminada; sigue menguando.',
      'pt-br': 'Hoje vemos metade da lua iluminada, a caminho da lua nova.',
    },
    {
      en: "The moon is half lit and waning.",
      es: 'Hoy vemos media luna; después vendrá la luna nueva.',
      'pt-br': 'A lua está pela metade e continua minguando.',
    },
  ],
}
