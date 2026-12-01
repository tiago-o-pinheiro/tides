import type { ZodiacSign } from '../../types'
import type { SkyNoteCopy } from './types'

export const moonIngressCopy: Record<ZodiacSign, readonly SkyNoteCopy[]> = {
  aries: [
    {
      en: "The moon enters Aries today.",
      es: "La luna entra hoy en Aries, un signo de iniciativa.",
      'pt-br': "A lua entra em Áries hoje, signo de iniciativa.",
    },
    {
      en: "The moon moves into Aries.",
      es: "La luna llega a Aries, asociado con actuar sin demora.",
      'pt-br': "A lua chega hoje a Áries, signo de ação.",
    },
  ],
  taurus: [
    {
      en: "The moon enters Taurus today.",
      es: "La luna entra en Tauro, signo de calma.",
      'pt-br': "A lua entra em Touro hoje, signo de estabilidade.",
    },
    {
      en: "The moon moves into Taurus.",
      es: "La luna llega a Tauro, signo de constancia.",
      'pt-br': "A lua chega hoje a Touro, signo de constância.",
    },
  ],
  gemini: [
    {
      en: "The moon enters Gemini today.",
      es: "La luna entra hoy en Géminis, un signo de curiosidad.",
      'pt-br': "A lua entra em Gêmeos hoje, signo de curiosidade.",
    },
    {
      en: "The moon moves into Gemini.",
      es: "La luna llega a Géminis, signo de curiosidad.",
      'pt-br': "A lua chega hoje a Gêmeos, signo de conversa.",
    },
  ],
  cancer: [
    {
      en: "The moon enters Cancer today.",
      es: "La luna entra hoy en Cáncer, el signo que rige.",
      'pt-br': "A lua entra em Câncer hoje, signo de cuidado.",
    },
    {
      en: "The moon moves into Cancer.",
      es: "La luna llega a Cáncer, signo del hogar.",
      'pt-br': "A lua chega hoje a Câncer, seu próprio signo.",
    },
  ],
  leo: [
    {
      en: "The moon enters Leo today.",
      es: "La luna entra hoy en Leo, un signo de expresión personal.",
      'pt-br': "A lua entra em Leão hoje, signo de expressão.",
    },
    {
      en: "The moon moves into Leo.",
      es: "La luna llega a Leo, signo de expresión.",
      'pt-br': "A lua chega hoje a Leão, signo de criatividade.",
    },
  ],
  virgo: [
    {
      en: "The moon enters Virgo today.",
      es: "La luna entra hoy en Virgo, atenta a lo pequeño.",
      'pt-br': "A lua entra em Virgem hoje, signo dos detalhes.",
    },
    {
      en: "The moon moves into Virgo.",
      es: "La luna llega a Virgo, cada cosa en su sitio.",
      'pt-br': "A lua chega hoje a Virgem, signo de atenção.",
    },
  ],
  libra: [
    {
      en: "The moon enters Libra today.",
      es: "La luna entra hoy en Libra, buscando equilibrio.",
      'pt-br': "A lua entra em Libra hoje, signo de equilíbrio.",
    },
    {
      en: "The moon moves into Libra.",
      es: "La luna llega a Libra, signo de equilibrio.",
      'pt-br': "A lua chega hoje a Libra, signo de relações.",
    },
  ],
  scorpio: [
    {
      en: "The moon enters Scorpio today.",
      es: "La luna entra en Escorpio, signo de intensidad.",
      'pt-br': "A lua entra em Escorpião hoje, signo de intensidade.",
    },
    {
      en: "The moon moves into Scorpio.",
      es: "La luna llega a Escorpio, signo de intimidad.",
      'pt-br': "A lua chega hoje a Escorpião, signo de profundidade.",
    },
  ],
  sagittarius: [
    {
      en: "The moon enters Sagittarius today.",
      es: "La luna entra hoy en Sagitario, un signo de exploración.",
      'pt-br': "A lua entra em Sagitário hoje, signo de exploração.",
    },
    {
      en: "The moon moves into Sagittarius.",
      es: "La luna llega a Sagitario, mira más allá.",
      'pt-br': "A lua chega hoje a Sagitário, signo de descoberta.",
    },
  ],
  capricorn: [
    {
      en: "The moon enters Capricorn today.",
      es: "La luna entra hoy en Capricornio, a paso firme.",
      'pt-br': "A lua entra em Capricórnio hoje, signo de constância.",
    },
    {
      en: "The moon moves into Capricorn.",
      es: "La luna llega a Capricornio, signo de esfuerzo.",
      'pt-br': "A lua chega hoje a Capricórnio, signo de esforço.",
    },
  ],
  aquarius: [
    {
      en: "The moon enters Aquarius today.",
      es: "La luna entra hoy en Acuario, con vista amplia.",
      'pt-br': "A lua entra em Aquário hoje, signo de independência.",
    },
    {
      en: "The moon moves into Aquarius.",
      es: "La luna llega a Acuario, signo de nuevas ideas.",
      'pt-br': "A lua chega hoje a Aquário, signo de ideias.",
    },
  ],
  pisces: [
    {
      en: "The moon enters Pisces today.",
      es: "La luna entra hoy en Piscis, un signo de sensibilidad.",
      'pt-br': "A lua entra em Peixes hoje, signo de imaginação.",
    },
    {
      en: "The moon moves into Pisces.",
      es: "La luna llega a Piscis, signo de empatía.",
      'pt-br': "A lua chega hoje a Peixes, signo de sensibilidade.",
    },
  ],
}

export const moonIngressAnticipationCopy: readonly SkyNoteCopy[] = [
  {
    en: "The moon enters ${sign} tomorrow.",
    es: "Mañana la luna entra en ${sign}.",
    'pt-br': "Amanhã a lua entra em ${sign}.",
  },
  {
    en: "Tomorrow the moon moves into ${sign}.",
    es: "Mañana la luna cambia de signo y entra en ${sign}.",
    'pt-br': "Amanhã a lua passa para ${sign}.",
  },
  {
    en: "The moon moves into ${sign} tomorrow.",
    es: "La luna sigue mañana, entrando en ${sign}.",
    'pt-br': "A lua entra em ${sign} amanhã.",
  },
]
