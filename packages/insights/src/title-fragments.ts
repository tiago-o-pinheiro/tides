import type { AspectType, InnerPlanet, Lang, LunarEvent, PlanetKey, RetrogradeStation, ZodiacSign } from './types'

// Mirrors `astro.planet.*` / `astro.sign.*` in packages/translations/src/{en,es,pt-br}.ts.
// Kept local — packages/insights has no dependency on @tides/translations.

export const LANGS: readonly Lang[] = ['en', 'es', 'pt-br']

export const SIGN_NAME: Record<Lang, Record<ZodiacSign, string>> = {
  en: {
    aries: 'Aries',
    taurus: 'Taurus',
    gemini: 'Gemini',
    cancer: 'Cancer',
    leo: 'Leo',
    virgo: 'Virgo',
    libra: 'Libra',
    scorpio: 'Scorpio',
    sagittarius: 'Sagittarius',
    capricorn: 'Capricorn',
    aquarius: 'Aquarius',
    pisces: 'Pisces',
  },
  es: {
    aries: 'Aries',
    taurus: 'Tauro',
    gemini: 'Géminis',
    cancer: 'Cáncer',
    leo: 'Leo',
    virgo: 'Virgo',
    libra: 'Libra',
    scorpio: 'Escorpio',
    sagittarius: 'Sagitario',
    capricorn: 'Capricornio',
    aquarius: 'Acuario',
    pisces: 'Piscis',
  },
  'pt-br': {
    aries: 'Áries',
    taurus: 'Touro',
    gemini: 'Gêmeos',
    cancer: 'Câncer',
    leo: 'Leão',
    virgo: 'Virgem',
    libra: 'Libra',
    scorpio: 'Escorpião',
    sagittarius: 'Sagitário',
    capricorn: 'Capricórnio',
    aquarius: 'Aquário',
    pisces: 'Peixes',
  },
}

// Zodiac order for the cusp title's "moving from A into B" pair — the sign
// after `template.sign` in this order is the cusp's bordering sign B.
const ZODIAC_ORDER: readonly ZodiacSign[] = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
]

export const nextSign = (sign: ZodiacSign): ZodiacSign => {
  const idx = ZODIAC_ORDER.indexOf(sign)
  return ZODIAC_ORDER[(idx + 1) % ZODIAC_ORDER.length]!
}

// Bare planet name, no article, no possessive — "Sol", "Mercuri", "Vênus"...
export const BARE_PLANET_NAME: Record<Lang, Record<'sun' | 'moon' | InnerPlanet, string>> = {
  en: { sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', mars: 'Mars' },
  es: { sun: 'Sol', moon: 'Luna', mercury: 'Mercurio', venus: 'Venus', mars: 'Marte' },
  'pt-br': { sun: 'Sol', moon: 'Lua', mercury: 'Mercúrio', venus: 'Vênus', mars: 'Marte' },
}

// Sun/Moon take the definite article as a standalone subject ("The Sun",
// "La Lluna"); Mercury, Venus, Mars are bare names (see insight-voice.md
// "Title patterns" § Articles).
export const ARTICLE_PLANET_NAME: Record<Lang, Record<'sun' | 'moon', string>> = {
  en: { sun: 'The Sun', moon: 'The Moon' },
  es: { sun: 'El Sol', moon: 'La Luna' },
  'pt-br': { sun: 'O Sol', moon: 'A Lua' },
}

// Planets whose PT-BR possessive takes the feminine article ("a sua Lua",
// "a sua Vênus"). Everything else (Sun, Mercury, Mars) is masculine.
// Venus is FEMININE per the shipped v1 translator convention — do not regress.
const FEMININE_POSSESSIVE_PLANETS: ReadonlySet<PlanetKey> = new Set(['moon', 'venus'])

export type PossessivePreposition = 'none' | 'to' | 'from'

// The article/possessive that precedes a natal planet name. CA and PT-BR mark
// gender and contracts the preposition with the article (de+o→do, a+o→ao,
// a+a→à, de+a→da), so the preposition
// cannot be baked into a translation string ahead of the planet.
export const possessiveDeterminer = (
  lang: Lang,
  planet: PlanetKey,
  preposition: PossessivePreposition,
): string => {
  const feminine = FEMININE_POSSESSIVE_PLANETS.has(planet)
  switch (lang) {
    case 'en':
      if (preposition === 'to') return 'to your'
      if (preposition === 'from') return 'from your'
      return 'your'
    case 'es':
      if (preposition === 'to') return 'a tu'
      if (preposition === 'from') return 'de tu'
      return 'tu'
    case 'pt-br':
      if (preposition === 'to') return feminine ? 'à sua' : 'ao seu'
      if (preposition === 'from') return feminine ? 'da sua' : 'do seu'
      return feminine ? 'a sua' : 'o seu'
  }
}

// A subject's bare-planet name with the "your <planet>" possessive, used by
// lunar-event-on-natal ("New moon on your Sun") and transit-aspect-to-natal
// ("...your Moon"). EN/ES possessives don't mark gender; PT-BR does.
export const possessivePlanetPhrase = (lang: Lang, planet: 'sun' | 'moon' | InnerPlanet): string =>
  `${possessiveDeterminer(lang, planet, 'none')} ${BARE_PLANET_NAME[lang][planet]}`

// "{Subject} is in {Sign}" verb+locative — shared by current-moon-mood,
// seasonal-sun-sign, and inner-planet-in-sign non-cusp titles.
export const BE_IN_SIGN_VERB: Record<Lang, string> = {
  en: 'is in',
  es: 'está en',
  'pt-br': 'está em',
}// "{Subject} is moving from {A} into {B}" — the cusp title, shared by
// seasonal-sun-sign and inner-planet-in-sign.
export const movingFromIntoPhrase = (lang: Lang, from: string, into: string): string => {
  switch (lang) {
    case 'en':
      return `is moving from ${from} into ${into}`
    case 'es':
      return `está pasando de ${from} a ${into}`
    case 'pt-br':
      return `está passando de ${from} para ${into}`
  }
}

export const MERCURY_RETROGRADE_STATION_TITLE: Record<RetrogradeStation, Record<Lang, string>> = {
  'pre-shadow': {
    en: 'Mercury is slowing down',
    es: 'Mercurio se está frenando',
    'pt-br': 'Mercúrio está desacelerando',
  },
  // Shared across the retrograde window — repetition teaches the word; the
  // station's nuance lives in the body, not the title (insight-voice.md).
  'stationing-rx': {
    en: 'Mercury is retrograding',
    es: 'Mercurio está retrógrado',
    'pt-br': 'Mercúrio está retrógrado',
  },
  'mid-rx': {
    en: 'Mercury is retrograding',
    es: 'Mercurio está retrógrado',
    'pt-br': 'Mercúrio está retrógrado',
  },
  'stationing-direct': {
    en: 'Mercury is retrograding',
    es: 'Mercurio está retrógrado',
    'pt-br': 'Mercúrio está retrógrado',
  },
  'post-shadow': {
    en: 'Mercury is picking up speed again',
    es: 'Mercurio está recuperando velocidad',
    'pt-br': 'Mercúrio está recuperando velocidade',
  },
}

export const LUNATION_NAME: Record<LunarEvent, Record<Lang, string>> = {
  'new-moon': { en: 'New moon', es: 'Luna nueva', 'pt-br': 'Lua nova' },
  'full-moon': { en: 'Full moon', es: 'Luna llena', 'pt-br': 'Lua cheia' },
}

export const LUNATION_ON_PHRASE = (lang: Lang, lunationName: string, possessivePlanet: string): string => {
  switch (lang) {
    case 'en':
      return `${lunationName} on ${possessivePlanet}`
    default:
      return `${lunationName} sobre ${possessivePlanet}`
  }
}

// Aspect-type verb, phase-agnostic (title never distinguishes applying vs.
// separating — that lives in the body). Sextile and trine share "flows with"
// per insight-voice.md; the sextile/trine shared-copy question is deferred
// elsewhere and doesn't apply to titles.
export const ASPECT_VERB: Record<AspectType, Record<Lang, string>> = {
  conjunction: {
    en: 'meets',
    es: 'se encuentra con',
    'pt-br': 'se encontra com',
  },
  opposition: { en: 'faces', es: 'encara', 'pt-br': 'encara' },
  square: { en: 'pulls against', es: 'tensiona', 'pt-br': 'tensiona' },
  sextile: { en: 'flows with', es: 'fluye con', 'pt-br': 'flui com' },
  trine: { en: 'flows with', es: 'fluye con', 'pt-br': 'flui com' },
}

// Asc/MC never appear as a bare planet name — always this glossed phrase.
export const ASC_PHRASE: Record<Lang, string> = {
  en: 'the first impression you give',
  es: 'tu manera de llegar',
  'pt-br': 'o seu jeito de chegar',
}

export const MC_PHRASE: Record<Lang, string> = {
  en: 'your direction in the world',
  es: 'tu rumbo',
  'pt-br': 'o seu rumo',
}

const isArticlePlanet = (planet: PlanetKey): planet is 'sun' | 'moon' =>
  planet === 'sun' || planet === 'moon'

export const isPossessivePlanet = (
  planet: PlanetKey,
): planet is 'sun' | 'moon' | InnerPlanet =>
  planet === 'sun' || planet === 'moon' || planet === 'mercury' || planet === 'venus' || planet === 'mars'

// Transit subject name: Sun/Moon carry the article, everything else is bare
// (see "Articles" rule at the top of insight-voice.md's Title patterns §).
export const transitSubjectName = (lang: Lang, planet: PlanetKey): string => {
  if (isArticlePlanet(planet)) return ARTICLE_PLANET_NAME[lang][planet]
  if (isPossessivePlanet(planet)) return BARE_PLANET_NAME[lang][planet]
  // jupiter/saturn: not authored in the v1 catalog (personal planets only),
  // kept bare as a defensive fallback so the resolver stays total over `PlanetKey`.
  return planet
}
