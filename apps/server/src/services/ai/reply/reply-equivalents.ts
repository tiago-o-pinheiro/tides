import type { SupportedLocale } from '@tides/translations'
import { contentStems } from './reply-text-tools'

const EQUIVALENT_GROUPS: readonly (readonly string[])[] = [
  ['coche', 'autom', 'car', 'carro'],
  ['desca', 'repos', 'rest'],
  ['mira', 'mirad', 'mirar', 'miro', 'looke', 'look', 'olhar', 'olhou', 'olhad', 'olhei', 'olho', 'revis', 'busca', 'busc', 'procu', 'searc'],
  ['mochi', 'backp'],
  ['dormi', 'dorm', 'durmi', 'sleep', 'slept', 'suen', 'sono'],
  ['mal', 'badly', 'bad', 'mau'],
  ['sient', 'siento', 'sinto', 'sente', 'sorry', 'lamen', 'feel', 'felt'],
  ['ultim', 'last'],
  ['discu', 'argum', 'argue', 'fight'],
  ['decir', 'dije', 'dicho', 'dijo', 'told', 'tell', 'said', 'dito', 'dizer', 'disse'],
  ['due', 'becau'],
  ['gusta', 'gustad', 'disfr', 'enjoy', 'goste', 'gosto', 'gost'],
]

const NEUTRAL_FRAME_WORDS: Record<SupportedLocale, ReadonlySet<string>> = {
  es: new Set('lugar lugares sitio sitios cosa cosas misma mismo hecho dices vez'.split(' ')),
  'pt-br': new Set('lugar lugares coisa coisas mesma mesmo fato diz vez'.split(' ')),
  en: new Set('place places thing things same fact say says regarding concerning'.split(' ')),
}

const GROUP_OF = new Map<string, number>(
  EQUIVALENT_GROUPS.flatMap((group, index) => group.map((member): [string, number] => [member, index])),
)

export const equivalenceKeys = (token: string, locale: SupportedLocale): string[] => {
  const candidates = new Set([token, token.slice(0, 5), ...contentStems(token, locale)])
  return [...candidates].flatMap((candidate) => {
    const group = GROUP_OF.get(candidate)
    return group === undefined ? [] : [`equivalent:${group}`]
  })
}

export const isNeutralFrameWord = (token: string, locale: SupportedLocale): boolean =>
  NEUTRAL_FRAME_WORDS[locale].has(token)

const FREQUENCY_WORDS: Record<SupportedLocale, ReadonlySet<string>> = {
  es: new Set('siempre nunca jamas'.split(' ')),
  'pt-br': new Set('sempre nunca jamais'.split(' ')),
  en: new Set('always never ever often usually constantly'.split(' ')),
}

export const isFrequencyWord = (token: string, locale: SupportedLocale): boolean => FREQUENCY_WORDS[locale].has(token)
