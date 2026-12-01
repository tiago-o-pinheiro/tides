import type { ZodiacSign } from '../../types'
import type { SkyNoteCopy } from './types'

export const sunIngressCopy: Record<ZodiacSign, SkyNoteCopy> = {
  aries: {
    en: "The sun enters Aries today.",
    es: "El sol entra hoy en Aries, un signo de iniciativa.",
    'pt-br': "O sol entra em Áries hoje, no equinócio de março.",
  },
  taurus: {
    en: "The sun enters Taurus today.",
    es: "El sol entra hoy en Tauro, un signo de estabilidad.",
    'pt-br': "O sol entra em Touro hoje, signo de estabilidade.",
  },
  gemini: {
    en: "The sun enters Gemini today.",
    es: "El sol entra en Géminis, signo de curiosidad.",
    'pt-br': "O sol entra em Gêmeos hoje, signo de curiosidade.",
  },
  cancer: {
    en: "The sun enters Cancer today.",
    es: "El sol entra hoy en Cáncer, cerca del solsticio de junio.",
    'pt-br': "O sol entra em Câncer hoje, perto do solstício.",
  },
  leo: {
    en: "The sun enters Leo today.",
    es: "El sol entra hoy en Leo, el signo que rige.",
    'pt-br': "O sol entra em Leão hoje, signo de expressão.",
  },
  virgo: {
    en: "The sun enters Virgo today.",
    es: "El sol entra hoy en Virgo, un signo atento a los detalles.",
    'pt-br': "O sol entra em Virgem hoje, signo dos detalhes.",
  },
  libra: {
    en: "The sun enters Libra today.",
    es: "El sol entra hoy en Libra, día y noche se igualan.",
    'pt-br': "O sol entra em Libra hoje, no equinócio de setembro.",
  },
  scorpio: {
    en: "The sun enters Scorpio today.",
    es: "El sol entra en Escorpio, signo de intensidad.",
    'pt-br': "O sol entra em Escorpião hoje, signo de intensidade.",
  },
  sagittarius: {
    en: "The sun enters Sagittarius today.",
    es: "El sol entra hoy en Sagitario, un signo de exploración.",
    'pt-br': "O sol entra em Sagitário hoje, signo de exploração.",
  },
  capricorn: {
    en: "The sun enters Capricorn today.",
    es: "El sol entra en Capricornio: solsticio de diciembre.",
    'pt-br': "O sol entra em Capricórnio hoje, perto do solstício.",
  },
  aquarius: {
    en: "The sun enters Aquarius today.",
    es: "El sol entra en Acuario, signo de ideas nuevas.",
    'pt-br': "O sol entra em Aquário hoje, signo de ideias novas.",
  },
  pisces: {
    en: "The sun enters Pisces today.",
    es: "El sol entra hoy en Piscis, el último signo del zodiaco.",
    'pt-br': "O sol entra em Peixes hoje, último signo do zodíaco.",
  },
}

export const sunIngressAnticipationCopy: readonly SkyNoteCopy[] = [
  {
    en: "The sun enters ${sign} tomorrow.",
    es: "Mañana el sol entra en ${sign}, otra estación.",
    'pt-br': "Amanhã o sol entra em ${sign}.",
  },
  {
    en: "Tomorrow the sun moves into ${sign}.",
    es: "Mañana el sol cambia de signo y entra en ${sign}.",
    'pt-br': "O sol passa para ${sign} amanhã.",
  },
]
