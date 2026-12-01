import type { ZodiacSign } from '../../types'
import type { SkyNoteCopy } from './types'

export type MoonPassageTide = 'waxing' | 'waning'

export type MoonPassageCatalog = Record<
  ZodiacSign,
  Record<MoonPassageTide, readonly SkyNoteCopy[]>
>

export const moonPassageCopy: MoonPassageCatalog = {
  aries: {
    waxing: [
      {
        en: "The moon is waxing in Aries.",
        es: "La luna crece mientras pasa por Aries.",
        'pt-br': "A lua cresce em Áries.",
      },
      {
        en: "The moon is getting brighter in Aries.",
        es: "La luna gana luz en Aries, signo de iniciativa.",
        'pt-br': "A lua ganha luz em Áries, signo de iniciativa.",
      },
    ],
    waning: [
      {
        en: "The moon is waning in Aries.",
        es: "La luna mengua mientras pasa por Aries.",
        'pt-br': "A lua mingua em Áries.",
      },
      {
        en: "The moon is losing light in Aries.",
        es: "La luna pierde luz en Aries, signo de iniciativa.",
        'pt-br': "A lua perde luz em Áries, signo de iniciativa.",
      },
    ],
  },
  taurus: {
    waxing: [
      {
        en: "The moon is waxing in Taurus.",
        es: "La luna crece mientras pasa por Tauro.",
        'pt-br': "A lua cresce em Touro.",
      },
      {
        en: "The moon is getting brighter in Taurus.",
        es: "La luna gana luz en Tauro, signo de estabilidad.",
        'pt-br': "A lua ganha luz em Touro, signo de estabilidade.",
      },
    ],
    waning: [
      {
        en: "The moon is waning in Taurus.",
        es: "La luna mengua mientras pasa por Tauro.",
        'pt-br': "A lua mingua em Touro.",
      },
      {
        en: "The moon is losing light in Taurus.",
        es: "La luna pierde luz en Tauro, signo de estabilidad.",
        'pt-br': "A lua perde luz em Touro, signo de estabilidade.",
      },
    ],
  },
  gemini: {
    waxing: [
      {
        en: "The moon is waxing in Gemini.",
        es: "La luna crece mientras pasa por Géminis.",
        'pt-br': "A lua cresce em Gêmeos.",
      },
      {
        en: "The moon is getting brighter in Gemini.",
        es: "La luna gana luz en Géminis, signo de curiosidad.",
        'pt-br': "A lua ganha luz em Gêmeos, signo de curiosidade.",
      },
    ],
    waning: [
      {
        en: "The moon is waning in Gemini.",
        es: "La luna mengua mientras pasa por Géminis.",
        'pt-br': "A lua mingua em Gêmeos.",
      },
      {
        en: "The moon is losing light in Gemini.",
        es: "La luna pierde luz en Géminis, signo de curiosidad.",
        'pt-br': "A lua perde luz em Gêmeos, signo de curiosidade.",
      },
    ],
  },
  cancer: {
    waxing: [
      {
        en: "The moon is waxing in Cancer.",
        es: "La luna crece mientras pasa por Cáncer.",
        'pt-br': "A lua cresce em Câncer.",
      },
      {
        en: "The moon is getting brighter in Cancer.",
        es: "La luna gana luz en Cáncer, signo del hogar.",
        'pt-br': "A lua ganha luz em Câncer, signo de cuidado.",
      },
    ],
    waning: [
      {
        en: "The moon is waning in Cancer.",
        es: "La luna mengua mientras pasa por Cáncer.",
        'pt-br': "A lua mingua em Câncer.",
      },
      {
        en: "The moon is losing light in Cancer.",
        es: "La luna pierde luz en Cáncer, signo del hogar.",
        'pt-br': "A lua perde luz em Câncer, signo de cuidado.",
      },
    ],
  },
  leo: {
    waxing: [
      {
        en: "The moon is waxing in Leo.",
        es: "La luna crece mientras pasa por Leo.",
        'pt-br': "A lua cresce em Leão.",
      },
      {
        en: "The moon is getting brighter in Leo.",
        es: "La luna gana luz en Leo, signo de expresión.",
        'pt-br': "A lua ganha luz em Leão, signo de expressão.",
      },
    ],
    waning: [
      {
        en: "The moon is waning in Leo.",
        es: "La luna mengua mientras pasa por Leo.",
        'pt-br': "A lua mingua em Leão.",
      },
      {
        en: "The moon is losing light in Leo.",
        es: "La luna pierde luz en Leo, signo de expresión.",
        'pt-br': "A lua perde luz em Leão, signo de expressão.",
      },
    ],
  },
  virgo: {
    waxing: [
      {
        en: "The moon is waxing in Virgo.",
        es: "La luna crece mientras pasa por Virgo.",
        'pt-br': "A lua cresce em Virgem.",
      },
      {
        en: "The moon is getting brighter in Virgo.",
        es: "La luna gana luz en Virgo, signo de los detalles.",
        'pt-br': "A lua ganha luz em Virgem, signo de detalhes.",
      },
    ],
    waning: [
      {
        en: "The moon is waning in Virgo.",
        es: "La luna mengua mientras pasa por Virgo.",
        'pt-br': "A lua mingua em Virgem.",
      },
      {
        en: "The moon is losing light in Virgo.",
        es: "La luna pierde luz en Virgo, signo de los detalles.",
        'pt-br': "A lua perde luz em Virgem, signo de detalhes.",
      },
    ],
  },
  libra: {
    waxing: [
      {
        en: "The moon is waxing in Libra.",
        es: "La luna crece mientras pasa por Libra.",
        'pt-br': "A lua cresce em Libra.",
      },
      {
        en: "The moon is getting brighter in Libra.",
        es: "La luna gana luz en Libra, signo de equilibrio.",
        'pt-br': "A lua ganha luz em Libra, signo de equilíbrio.",
      },
    ],
    waning: [
      {
        en: "The moon is waning in Libra.",
        es: "La luna mengua mientras pasa por Libra.",
        'pt-br': "A lua mingua em Libra.",
      },
      {
        en: "The moon is losing light in Libra.",
        es: "La luna pierde luz en Libra, signo de equilibrio.",
        'pt-br': "A lua perde luz em Libra, signo de equilíbrio.",
      },
    ],
  },
  scorpio: {
    waxing: [
      {
        en: "The moon is waxing in Scorpio.",
        es: "La luna crece mientras pasa por Escorpio.",
        'pt-br': "A lua cresce em Escorpião.",
      },
      {
        en: "The moon is getting brighter in Scorpio.",
        es: "La luna gana luz en Escorpio, signo de intimidad.",
        'pt-br': "A lua ganha luz em Escorpião, signo de intensidade.",
      },
    ],
    waning: [
      {
        en: "The moon is waning in Scorpio.",
        es: "La luna mengua mientras pasa por Escorpio.",
        'pt-br': "A lua mingua em Escorpião.",
      },
      {
        en: "The moon is losing light in Scorpio.",
        es: "La luna pierde luz en Escorpio, signo de intimidad.",
        'pt-br': "A lua perde luz em Escorpião, signo de intensidade.",
      },
    ],
  },
  sagittarius: {
    waxing: [
      {
        en: "The moon is waxing in Sagittarius.",
        es: "La luna crece mientras pasa por Sagitario.",
        'pt-br': "A lua cresce em Sagitário.",
      },
      {
        en: "The moon is getting brighter in Sagittarius.",
        es: "La luna gana luz en Sagitario, signo de exploración.",
        'pt-br': "A lua ganha luz em Sagitário, signo de exploração.",
      },
    ],
    waning: [
      {
        en: "The moon is waning in Sagittarius.",
        es: "La luna mengua mientras pasa por Sagitario.",
        'pt-br': "A lua mingua em Sagitário.",
      },
      {
        en: "The moon is losing light in Sagittarius.",
        es: "La luna pierde luz en Sagitario, signo de exploración.",
        'pt-br': "A lua perde luz em Sagitário, signo de exploração.",
      },
    ],
  },
  capricorn: {
    waxing: [
      {
        en: "The moon is waxing in Capricorn.",
        es: "La luna crece mientras pasa por Capricornio.",
        'pt-br': "A lua cresce em Capricórnio.",
      },
      {
        en: "The moon is getting brighter in Capricorn.",
        es: "La luna gana luz en Capricornio, signo de constancia.",
        'pt-br': "A lua está crescendo em Capricórnio, signo da persistência.",
      },
    ],
    waning: [
      {
        en: "The moon is waning in Capricorn.",
        es: "La luna mengua mientras pasa por Capricornio.",
        'pt-br': "A lua mingua em Capricórnio.",
      },
      {
        en: "The moon is losing light in Capricorn.",
        es: "La luna pierde luz en Capricornio, signo de constancia.",
        'pt-br': "A lua perde luz em Capricórnio, signo de persistência.",
      },
    ],
  },
  aquarius: {
    waxing: [
      {
        en: "The moon is waxing in Aquarius.",
        es: "La luna crece mientras pasa por Acuario.",
        'pt-br': "A lua cresce em Aquário.",
      },
      {
        en: "The moon is getting brighter in Aquarius.",
        es: "La luna gana luz en Acuario, signo de independencia.",
        'pt-br': "A lua ganha luz em Aquário, signo de independência.",
      },
    ],
    waning: [
      {
        en: "The moon is waning in Aquarius.",
        es: "La luna mengua mientras pasa por Acuario.",
        'pt-br': "A lua mingua em Aquário.",
      },
      {
        en: "The moon is losing light in Aquarius.",
        es: "La luna pierde luz en Acuario, signo de independencia.",
        'pt-br': "A lua perde luz em Aquário, signo de independência.",
      },
    ],
  },
  pisces: {
    waxing: [
      {
        en: "The moon is waxing in Pisces.",
        es: "La luna crece mientras pasa por Piscis.",
        'pt-br': "A lua cresce em Peixes.",
      },
      {
        en: "The moon is getting brighter in Pisces.",
        es: "La luna gana luz en Piscis, signo de sensibilidad.",
        'pt-br': "A lua ganha luz em Peixes, signo de imaginação.",
      },
    ],
    waning: [
      {
        en: "The moon is waning in Pisces.",
        es: "La luna mengua mientras pasa por Piscis.",
        'pt-br': "A lua mingua em Peixes.",
      },
      {
        en: "The moon is losing light in Pisces.",
        es: "La luna pierde luz en Piscis, signo de sensibilidad.",
        'pt-br': "A lua perde luz em Peixes, signo de imaginação.",
      },
    ],
  },
}
