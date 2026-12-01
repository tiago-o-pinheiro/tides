import type { InnerIngressPlanet } from '@tides/astro'
import type { SkyNoteCopy } from './types'

export const innerPlanetIngressCopy: Record<InnerIngressPlanet, readonly SkyNoteCopy[]> = {
  mercury: [
    {
      en: "Mercury enters ${sign} today.",
      es: "Mercurio entra hoy en ${sign}.",
      'pt-br': "Mercúrio entra em ${sign} hoje.",
    },
    {
      en: "Mercury moves into ${sign}.",
      es: "Hoy Mercurio cambia de signo y pasa a ${sign}.",
      'pt-br': "Mercúrio passa para ${sign} hoje.",
    },
  ],
  venus: [
    {
      en: "Venus enters ${sign} today.",
      es: "Venus entra hoy en ${sign}.",
      'pt-br': "Vênus entra em ${sign} hoje.",
    },
    {
      en: "Venus moves into ${sign}.",
      es: "Hoy Venus cambia de signo y pasa a ${sign}.",
      'pt-br': "Vênus passa para ${sign} hoje.",
    },
  ],
  mars: [
    {
      en: "Mars enters ${sign} today.",
      es: "Marte entra hoy en ${sign}.",
      'pt-br': "Marte entra em ${sign} hoje.",
    },
    {
      en: "Mars moves into ${sign}.",
      es: "Hoy Marte cambia de signo y pasa a ${sign}.",
      'pt-br': "Marte passa para ${sign} hoje.",
    },
  ],
}

export const innerPlanetIngressAnticipationCopy: Record<
  InnerIngressPlanet,
  readonly SkyNoteCopy[]
> = {
  mercury: [
    {
      en: "Mercury enters ${sign} tomorrow.",
      es: "Mañana Mercurio entra en ${sign}.",
      'pt-br': "Amanhã Mercúrio entra em ${sign}.",
    },
    {
      en: "Tomorrow Mercury moves into ${sign}.",
      es: "Mercurio cambia de signo mañana y entra en ${sign}.",
      'pt-br': "Mercúrio passa para ${sign} amanhã.",
    },
  ],
  venus: [
    {
      en: "Venus enters ${sign} tomorrow.",
      es: "Mañana Venus entra en ${sign}.",
      'pt-br': "Amanhã Vênus entra em ${sign}.",
    },
    {
      en: "Tomorrow Venus moves into ${sign}.",
      es: "Venus cambia de signo mañana y entra en ${sign}.",
      'pt-br': "Vênus passa para ${sign} amanhã.",
    },
  ],
  mars: [
    {
      en: "Mars enters ${sign} tomorrow.",
      es: "Mañana Marte entra en ${sign}.",
      'pt-br': "Amanhã Marte entra em ${sign}.",
    },
    {
      en: "Tomorrow Mars moves into ${sign}.",
      es: "Marte cambia de signo mañana y entra en ${sign}.",
      'pt-br': "Marte passa para ${sign} amanhã.",
    },
  ],
}
