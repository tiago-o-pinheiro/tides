import type { SkyAspectFamily } from '@tides/astro'
import type { SkyNoteCopy } from './types'

export const skyAspectCopy: Record<SkyAspectFamily, readonly SkyNoteCopy[]> = {
  meeting: [
    {
      en: "Today ${planetA} and ${planetB} appear close in the zodiac.",
      es: "Hoy ${planetA} y ${planetB} se encuentran en el cielo.",
      'pt-br': "Hoje ${planetA} e ${planetB} estão em conjunção.",
    },
    {
      en: "${planetA} and ${planetB} meet in the zodiac today.",
      es: "Hoy ${planetA} y ${planetB} están muy cerca en el zodiaco.",
      'pt-br': "Hoje ${planetA} e ${planetB} estão próximos no zodíaco.",
    },
    {
      en: "Today ${planetA} and ${planetB} are close in the zodiac.",
      es: "Hoy ${planetA} y ${planetB} coinciden en el zodiaco.",
      'pt-br': "Hoje ${planetA} e ${planetB} se alinham no zodíaco.",
    },
  ],
  flow: [
    {
      en: "Today ${planetA} and ${planetB} form an easy aspect.",
      es: "Hoy ${planetA} y ${planetB} forman un ángulo armónico.",
      'pt-br': "Hoje ${planetA} e ${planetB} formam um ângulo harmônico.",
    },
    {
      en: "${planetA} and ${planetB} form a harmonious angle today.",
      es: "Hoy ${planetA} y ${planetB} están en una relación fluida.",
      'pt-br': "Hoje ${planetA} e ${planetB} formam um ângulo harmônico.",
    },
    {
      en: "Today ${planetA} and ${planetB} are in a flowing aspect.",
      es: "Hoy ${planetA} y ${planetB} forman un aspecto fluido.",
      'pt-br': "Hoje ${planetA} e ${planetB} estão em um aspecto fluido.",
    },
  ],
  tension: [
    {
      en: "Today ${planetA} and ${planetB} form a tense aspect.",
      es: "Hoy ${planetA} y ${planetB} forman un aspecto de tensión.",
      'pt-br': "Hoje ${planetA} e ${planetB} formam um aspecto tenso.",
    },
    {
      en: "There is a tense angle between ${planetA} and ${planetB} today.",
      es: "Hoy hay tensión entre ${planetA} y ${planetB}.",
      'pt-br': "Hoje ${planetA} e ${planetB} formam um ângulo de tensão.",
    },
    {
      en: "${planetA} and ${planetB} are in a tense aspect today.",
      es: "Hoy ${planetA} y ${planetB} apuntan en direcciones distintas.",
      'pt-br': "Hoje ${planetA} e ${planetB} estão em tensão.",
    },
  ],
}
