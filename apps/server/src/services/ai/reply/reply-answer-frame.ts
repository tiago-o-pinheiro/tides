import type { SupportedLocale } from '@tides/translations'

const FRAME_VOCABULARY: Record<SupportedLocale, string> = {
  es: 'una posibilidad posibilidades opcion opciones palabras palabra primera primer segunda respuesta respuestas entrada hoy escrito escribiste escribio dicho dijiste apuntado nombrado planteado mencionado mencionaste mencionas pensado pensaste comentado explicado imaginado cualquiera cualquier ninguna ninguno puede pueden podria podrian servir sirve encaja encajar sentido vez cosas parte partes aparece aparecen relacion relaciones mezcla texto unidas unida juntas juntos junto veo ves ven se ve',
  'pt-br': 'possibilidade possibilidades opcao opcoes palavras palavra primeira primeiro segunda resposta respostas registro hoje escrito escreveu dito disse apontado pensado pensou comentado explicado imaginado mencionado mencionou qualquer nenhuma nenhum pode podem poderia servir serve encaixa encaixar sentido tirar da dá vez coisas parte partes aparece aparecem relacao relacoes mistura texto juntas juntos vejo ve veem',
  en: 'possibility possibilities option options words word first second reply replies entry today wrote written said named mentioned mention mentioned thought noted explained imagined one either neither none can could may might serve serves fits fit sense instead things part parts appears appear relationship relationships mix text together see sees wording',
}

const OPTION_NOUNS = 'posibilidades|opciones|alternativas|possibilidades|opcoes|opções|alternativas|possibilities|options|alternatives'
const OPTION_PAIR = new RegExp(`(?<![\\p{L}])(?:dos|duas|two|both|ambas|as duas|las dos|the two)\\s+(?:${OPTION_NOUNS})(?![\\p{L}])`, 'giu')
const EITHER_OF_THE_OPTIONS =
  /(?<![\p{L}])(?:cualquiera|ninguna|ninguno|qualquer uma|nenhuma|either|neither)\s+(?:de\s+las\s+dos|das\s+duas|dos\s+dois|of\s+the\s+two|of\s+both)(?![\p{L}])/giu

export const frameVocabularyOf = (locale: SupportedLocale): string => FRAME_VOCABULARY[locale]

const RECENT_ATTRIBUTION = /\b(?:(?:take|use) or leave(?: it)?|puedes dejarl[ao]|pode deixar|podes deixar|hace un momento|agora h[aá] pouco|h[aá] pouco|a moment ago|just now)\b/giu

export const withoutAttributionFrames = (text: string): string =>
  text.replace(RECENT_ATTRIBUTION, ' ').replace(OPTION_PAIR, ' ').replace(EITHER_OF_THE_OPTIONS, ' ')
