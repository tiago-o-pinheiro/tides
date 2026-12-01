import type { SupportedLocale } from '@tides/translations'

export const REPLY_ANSWER_WORDS_MAX = 60
export const REPLY_ANSWER_SENTENCES_MAX = 3

export const IMPERATIVE_PHRASES: Record<SupportedLocale, readonly string[]> = {
  en: ['should', 'must', 'have to', 'has to', 'try', 'try to'],
  es: ['deberias', 'debes', 'tienes que', 'hay que', 'prueba a', 'intenta', 'intentalo'],
  'pt-br': ['voce deveria', 'deveria', 'voce deve', 'tem que', 'voce tem que', 'tente'],
}

export const NEED_PHRASES: Record<SupportedLocale, readonly string[]> = {
  en: ['need to'],
  es: ['necesitas'],
  'pt-br': ['precisa', 'voce precisa'],
}

export const REGISTER_BANNED_PHRASES: readonly string[] = [
  'hold space', 'lean in', 'inner child', 'shadow work', 'healing journey', 'self care', 'trauma response',
  'attachment style', 'toxic', 'embrace your truth', 'manifest', 'manifesting', 'high vibration',
  'abrazar tu sombra', 'sanar tu nino interior', 'nino interior', 'trabajar la herida', 'manifestar',
  'vibrar alto', 'alinear energias', 'autocuidado', 'sanacion', 'toxico', 'toxica',
  'se acolher', 'trabalhar a sua dor', 'curar a sua crianca interior', 'crianca interior', 'autocuidado',
  'horoscope', 'horoscopo', 'zodiac', 'zodiaco', 'astrology', 'astrologia', 'astrological', 'astrologico',
  'retrograde', 'retrogrado', 'birth chart', 'natal chart', 'carta astral', 'mapa astral',
]

export const FIRST_PERSON_TOKENS: Record<SupportedLocale, ReadonlySet<string>> = {
  en: new Set(["i", "i'm", "i've", "i'd", "i'll", 'we', "we're", "we've", "we'll", "let's", 'my', 'our', 'us']),
  es: new Set(['yo', 'nosotros', 'nosotras', 'creo', 'pienso', 'opino', 'mi', 'mis', 'nuestro', 'nuestra']),
  'pt-br': new Set(['eu', 'acho', 'penso', 'creio', 'meu', 'minha', 'meus', 'minhas', 'nosso', 'nossa']),
}
