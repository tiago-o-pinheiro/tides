import { buildBoundedRegExp } from './lexicon-term-match'
import {
  determinedSubject,
  nominalisedActPattern,
  outsideWorldGivesNounPattern,
  subjectAlternatives,
} from './register-phrase-builders'

const ES_DETERMINERS = [
  'el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'este', 'esta', 'ese', 'esa',
  'aquel', 'aquella',
]
const ES_SUBJECT_NOUNS = [
  'día', 'noche', 'tarde', 'mañana', 'madrugada', 'tiempo', 'lluvia', 'cielo', 'luz', 'estación',
  'aire', 'brisa', 'viento', 'frío', 'calor', 'temperatura', 'sol', 'agua',
]
export const ES_SUBJECT = subjectAlternatives([
  determinedSubject(ES_DETERMINERS, ES_SUBJECT_NOUNS),
  'la\\s+hora',
  'hoy',
  'eso',
  'esto',
  'aquello',
])
export const ES_FILLERS = [
  'te', 'se', 'puede', 'pueda', 'podía', 'ha', 'haya', 'había', 'ya', 'todavía', 'aún',
  'parece', 'parecía', 'quizá', 'quizás', 'tal', 'vez', 'no', 'suavemente', 'estar', 'haber',
]
export const ES_AGENT_VERBS = [
  'invita', 'invitan', 'invitaba', 'invitaban', 'invitó', 'invitar', 'invitando',
  'convida', 'convidan', 'convidar', 'empuja', 'empujan', 'empujaba', 'empujó', 'empujar',
  'empujando', 'pide', 'piden', 'pedía', 'pidió', 'pedir', 'pidiendo', 'trae', 'traen', 'traía',
  'trajo', 'traído', 'traer', 'trayendo', 'ofrece', 'ofrecen', 'ofrecía', 'ofreció', 'ofrecido',
  'ofrecer', 'ofreciendo', 'envuelve', 'envuelven', 'envolvía', 'envolver', 'envolviendo',
  'abraza', 'abrazan', 'recuerda', 'recuerdan', 'recordaba', 'recordar', 'recordando',
  'enseña', 'enseñan', 'enseñaba', 'enseñar', 'llama', 'llaman', 'llamaba', 'llamar', 'llamando',
  'quiere', 'quieren', 'quería', 'sostiene', 'sostienen', 'sostener', 'da', 'dan', 'daba', 'dio',
  'dado', 'dar', 'dando', 'manda', 'mandan', 'pregunta', 'preguntan', 'susurra', 'susurran',
  'susurrar', 'susurrando', 'arrastra', 'arrastran', 'regala', 'exige', 'exigen', 'dice', 'dicen',
  'decía',
]

const ES_READER_SUBJECTS = [
  'tú', 'tu', 'has', 'habías', 'hayas', 'puedes', 'podrías', 'pudiste', 'sueles', 'acabas',
  'necesitas', 'quieres',
]
// `abrir` is deliberately absent — see outsideWorldGivesNounPattern.
const ES_GIVING_VERBS = [
  'ofrecer', 'ofrece', 'ofrecen', 'ofrecía', 'ofrecían', 'ofreció', 'ofrecido', 'ofreciendo',
  'dar', 'da', 'dan', 'daba', 'dio', 'dado', 'dando', 'brindar', 'brinda', 'brindan', 'brindaba',
  'brindó', 'brindado', 'brindando', 'conceder', 'concede', 'conceden', 'concedió', 'concedido',
  'regalar', 'regala', 'regalan', 'regaló', 'regalado', 'traer', 'trae', 'traen', 'traía',
  'trajo', 'traído', 'traido', 'trayendo', 'proporcionar', 'proporciona', 'proporcionan',
  'proporcionaba', 'proporcionó', 'proporcionado', 'ofreciera', 'ofreciese', 'trajera',
  'trajese',
]
const ES_INDEFINITES = ['un', 'una']
const ES_GIFT_NOUNS = [
  'espacio', 'respiro', 'pausa', 'alivio', 'momento', 'instante', 'descanso', 'tregua', 'hueco',
  'margen', 'refugio', 'calma', 'quietud', 'sosiego',
]
export const ES_GIVES_NOUN = outsideWorldGivesNounPattern({
  readerSubjects: ES_READER_SUBJECTS,
  fillers: ES_FILLERS,
  verbs: ES_GIVING_VERBS,
  indefinites: ES_INDEFINITES,
  gifts: ES_GIFT_NOUNS,
})

export const ES_RELEASE_PLATITUDE = buildBoundedRegExp(
  '(?:soltar|soltando|suelta|dejar\\s+ir)\\s+lo\\s+que\\s+ya\\s+no\\s+(?:te\\s+)?(?:sirve|necesitas|suma|aporta|hace\\s+falta)',
  'iu',
)

export const ES_NOMINALISED = nominalisedActPattern(
  ['esa', 'esta', 'ese', 'este', 'aquella', 'aquel', 'tu'],
  ['resistencia', 'evitación', 'bloqueo', 'postergación', 'reticencia', 'necesidad\\s+de\\s+controlar'],
)
