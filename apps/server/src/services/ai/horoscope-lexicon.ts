import type { AspectType, PlanetKey } from '@tides/astro'
import type {
  HoroscopeAngleKey as AngleKey,
  HouseNumber,
  WeeklyZodiacSign as ZodiacSign,
} from '@tides/insights'
import type { SupportedLocale } from '@tides/translations'

/**
 * Anti-hallucination lexicon — the *universe* of astrology surface-terms per
 * locale. The horoscope validator (`validate-horoscope-output.ts`) computes the
 * *allowed* subset from the digest, then scans the model's output for any
 * universe term outside that subset. A term here that is NOT allowed by the
 * digest is a hallucinated planet / sign / aspect / house / angle.
 *
 * TRANSLATOR HANDOFF — this file is owned by the `translator-es` and
 * `translator-pt-br` agents (verified by `qa-linguistic`). Rules:
 *   1. Terms are lowercase; matching is word-boundary + case-insensitive.
 *   2. Include EVERY way a body/sign/aspect/angle/house is *named in prose* in
 *      that language — nouns, common alternates, and the everyday form (e.g. a
 *      writer may say "la Luna", so the bare noun "luna" belongs under `moon`).
 *   3. Prefer FALSE POSITIVES over false negatives: an over-broad term costs a
 *      (bounded) regeneration; a missing term lets a hallucination ship. But
 *      flag genuinely ambiguous common words in a comment (see `signs` below —
 *      "leo" is also Spanish "I read") so QA can weigh them.
 *   4. `natalMarkers` are the possessive / "natal" words that, sitting next to a
 *      body term, assert a *natal contact*. Historical lower-tier payloads are
 *      still decoded and checked, but are never selected for new generation.
 *   5. EN is the reference; ES/PT-BR are SEEDED with cognates and marked
 *      `TODO(translator-*)` where a native pass must verify/extend.
 */
export type LexiconTermList = readonly string[]

export type HoroscopeLexicon = {
  planets: Record<PlanetKey, LexiconTermList>
  signs: Record<ZodiacSign, LexiconTermList>
  aspects: Record<AspectType, LexiconTermList>
  angles: Record<AngleKey, LexiconTermList>
  houses: Record<HouseNumber, LexiconTermList>
  natalMarkers: LexiconTermList
}

const HOUSE_NUMBERS: readonly HouseNumber[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

const buildHouses = (
  builder: (n: HouseNumber) => LexiconTermList,
): Record<HouseNumber, LexiconTermList> =>
  HOUSE_NUMBERS.reduce(
    (acc, n) => {
      acc[n] = builder(n)
      return acc
    },
    {} as Record<HouseNumber, LexiconTermList>,
  )

const EN_ORDINALS: Record<HouseNumber, string> = {
  1: 'first',
  2: 'second',
  3: 'third',
  4: 'fourth',
  5: 'fifth',
  6: 'sixth',
  7: 'seventh',
  8: 'eighth',
  9: 'ninth',
  10: 'tenth',
  11: 'eleventh',
  12: 'twelfth',
}

const en: HoroscopeLexicon = {
  planets: {
    sun: ['sun'],
    moon: ['moon'],
    mercury: ['mercury'],
    venus: ['venus'],
    mars: ['mars'],
    jupiter: ['jupiter'],
    saturn: ['saturn'],
    uranus: ['uranus'],
    neptune: ['neptune'],
    pluto: ['pluto'],
  },
  signs: {
    Aries: ['aries'],
    Taurus: ['taurus'],
    Gemini: ['gemini'],
    Cancer: ['cancer'],
    Leo: ['leo'],
    Virgo: ['virgo'],
    Libra: ['libra'],
    Scorpio: ['scorpio'],
    Sagittarius: ['sagittarius'],
    Capricorn: ['capricorn'],
    Aquarius: ['aquarius'],
    Pisces: ['pisces'],
  },
  aspects: {
    conjunction: ['conjunction', 'conjunct', 'conjoins', 'conjoin'],
    sextile: ['sextile'],
    square: ['square', 'squares', 'squaring'],
    trine: ['trine', 'trines'],
    opposition: ['opposition', 'opposes', 'opposing', 'opposite'],
  },
  angles: {
    // Bare "rising" dropped now that angle names are always-forbidden: it rejects
    // ordinary prose ("a rising warmth"). "rising sign" keeps the astrological usage.
    asc: ['ascendant', 'rising sign'],
    mc: ['midheaven', 'medium coeli'],
    dsc: ['descendant'],
    // "nadir" is also everyday English for a low point; kept per FP-preferred — the
    // register avoids verdict language, so the collision is unlikely in practice.
    ic: ['imum coeli', 'nadir'],
  },
  houses: buildHouses((n) => [`${EN_ORDINALS[n]} house`, `house ${n}`, `${n}th house`]),
  natalMarkers: ['natal', 'your', 'you own'],
}

const ES_CARDINALS: Record<HouseNumber, string> = {
  1: 'uno',
  2: 'dos',
  3: 'tres',
  4: 'cuatro',
  5: 'cinco',
  6: 'seis',
  7: 'siete',
  8: 'ocho',
  9: 'nueve',
  10: 'diez',
  11: 'once',
  12: 'doce',
}

const ES_ORDINALS: Record<HouseNumber, string> = {
  1: 'primera',
  2: 'segunda',
  3: 'tercera',
  4: 'cuarta',
  5: 'quinta',
  6: 'sexta',
  7: 'séptima',
  8: 'octava',
  9: 'novena',
  10: 'décima',
  11: 'undécima',
  12: 'duodécima',
}

const es: HoroscopeLexicon = {
  planets: {
    sun: ['sol'],
    moon: ['luna'],
    mercury: ['mercurio'],
    venus: ['venus'],
    mars: ['marte'],
    jupiter: ['júpiter', 'jupiter'],
    saturn: ['saturno'],
    uranus: ['urano'],
    neptune: ['neptuno'],
    pluto: ['plutón', 'pluton'],
  },
  signs: {
    Aries: ['aries'],
    Taurus: ['tauro'],
    Gemini: ['géminis', 'geminis'],
    Cancer: ['cáncer', 'cancer'],
    // "leo" is also the 1sg present of "leer" (yo leo). Kept per FALSE-POSITIVE-preferred
    // rule; only false-fires when Leo is not in the digest AND the prose uses the verb.
    Leo: ['leo'],
    Virgo: ['virgo'],
    // "libra" is also the weight unit and the verb "librar" (él libra). Same trade-off as "leo".
    Libra: ['libra'],
    Scorpio: ['escorpio', 'escorpión', 'escorpion'],
    Sagittarius: ['sagitario'],
    Capricorn: ['capricornio'],
    Aquarius: ['acuario'],
    Pisces: ['piscis'],
  },
  aspects: {
    conjunction: ['conjunción', 'conjuncion', 'conjunto a', 'conjunta a'],
    sextile: ['sextil'],
    // "cuadra" (verb/noun) is common prose for the square; also means "block/stable" — FP-preferred.
    square: ['cuadratura', 'cuadra'],
    // "trino" is the everyday name for the trine in ES astrology; also means "trill" — FP-preferred.
    trine: ['trígono', 'trigono', 'trino'],
    opposition: ['oposición', 'oposicion', 'opuesto a', 'opuesta a'],
  },
  angles: {
    // "ascendente"/"descendente" are also adjectives ("una tendencia ascendente");
    // kept per FP-preferred — adjectival use is rare in this register, the astro
    // noun dominates. Reviewed for the always-forbidden angle ban, 2026-07-21.
    asc: ['ascendente'],
    mc: ['mediocielo', 'medio cielo'],
    dsc: ['descendente'],
    // "fondo del cielo" could appear as poetic sky description; kept per FP-preferred —
    // it is not a set phrase in ES and the register discourages scenic sky prose.
    ic: ['fondo del cielo'],
  },
  houses: buildHouses((n) => {
    const terms = [`casa ${n}`, `casa ${ES_CARDINALS[n]}`, `${ES_ORDINALS[n]} casa`]
    if (n === 11) terms.push('decimoprimera casa')
    if (n === 12) terms.push('decimosegunda casa')
    return terms
  }),
  natalMarkers: ['natal', 'tu', 'tus'],
}

const PT_CARDINALS: Record<HouseNumber, string> = {
  1: 'um',
  2: 'dois',
  3: 'três',
  4: 'quatro',
  5: 'cinco',
  6: 'seis',
  7: 'sete',
  8: 'oito',
  9: 'nove',
  10: 'dez',
  11: 'onze',
  12: 'doze',
}

const PT_ORDINALS: Record<HouseNumber, string> = {
  1: 'primeira',
  2: 'segunda',
  3: 'terceira',
  4: 'quarta',
  5: 'quinta',
  6: 'sexta',
  7: 'sétima',
  8: 'oitava',
  9: 'nona',
  10: 'décima',
  11: 'décima primeira',
  12: 'décima segunda',
}

const ptBr: HoroscopeLexicon = {
  planets: {
    sun: ['sol'],
    moon: ['lua'],
    mercury: ['mercúrio', 'mercurio'],
    venus: ['vênus', 'venus'],
    mars: ['marte'],
    jupiter: ['júpiter', 'jupiter'],
    saturn: ['saturno'],
    uranus: ['urano'],
    neptune: ['netuno'],
    pluto: ['plutão', 'plutao'],
  },
  signs: {
    // "áries" leads with an accent; Unicode-aware boundaries match it. "aries" stays for
    // prose written without the accent.
    Aries: ['áries', 'aries'],
    Taurus: ['touro'],
    Gemini: ['gêmeos', 'gemeos'],
    Cancer: ['câncer', 'cancer'],
    Leo: ['leão', 'leao'],
    Virgo: ['virgem'],
    // "libra" is also the weight unit and the verb "librar"; FP-preferred.
    Libra: ['libra'],
    Scorpio: ['escorpião', 'escorpiao'],
    Sagittarius: ['sagitário', 'sagitario'],
    Capricorn: ['capricórnio', 'capricornio'],
    // "aquário" is also "aquarium"; FP-preferred.
    Aquarius: ['aquário', 'aquario'],
    // "peixes" is also the plural noun "fish"; FP-preferred.
    Pisces: ['peixes'],
  },
  aspects: {
    conjunction: ['conjunção', 'conjuncao', 'conjunto a', 'conjunta a'],
    sextile: ['sextil'],
    // "quadra" (verb/noun) is common prose for the square; also means "court/block" — FP-preferred.
    square: ['quadratura', 'quadra'],
    // "trino" is also used for the trine in BR astrology; also means "trill" — FP-preferred.
    trine: ['trígono', 'trigono', 'trino'],
    opposition: ['oposição', 'oposicao', 'oposto a', 'oposta a'],
  },
  angles: {
    // "ascendente"/"descendente" are also adjectives; kept per FP-preferred (see ES note).
    asc: ['ascendente'],
    // Literal "no meio do céu" does not contain the contiguous term "meio céu", so no
    // everyday collision; kept unscoped.
    mc: ['meio-céu', 'meio ceu', 'meio-ceu'],
    dsc: ['descendente'],
    // "fundo do céu" could appear as poetic sky description; kept per FP-preferred.
    ic: ['fundo do céu', 'fundo do ceu'],
  },
  houses: buildHouses((n) => [`casa ${n}`, `casa ${PT_CARDINALS[n]}`, `${PT_ORDINALS[n]} casa`]),
  natalMarkers: ['natal', 'seu', 'sua', 'seus', 'suas'],
}

export const HOROSCOPE_LEXICON: Record<SupportedLocale, HoroscopeLexicon> = {
  en,
  es,
  'pt-br': ptBr,
}
