import { buildBoundedRegExp } from './lexicon-term-match'
import {
  determinedSubject,
  nominalisedActPattern,
  outsideWorldGivesNounPattern,
  subjectAlternatives,
} from './register-phrase-builders'

const PT_DETERMINERS = [
  'o', 'a', 'os', 'as', 'um', 'uma', 'uns', 'umas', 'este', 'esta', 'esse', 'essa',
  'aquele', 'aquela',
]
const PT_SUBJECT_NOUNS = [
  'dia', 'noite', 'tarde', 'manhã', 'madrugada', 'tempo', 'chuva', 'céu', 'luz', 'estação',
  'ar', 'brisa', 'vento', 'frio', 'calor', 'temperatura', 'sol', 'água',
]
export const PT_SUBJECT = subjectAlternatives([
  determinedSubject(PT_DETERMINERS, PT_SUBJECT_NOUNS),
  'a\\s+hora',
  'hoje',
  'isso',
  'isto',
  'aquilo',
])
export const PT_FILLERS = [
  'te', 'se', 'pode', 'podem', 'podia', 'possa', 'ter', 'tenha', 'tinha', 'já', 'ainda',
  'parece', 'parecia', 'pareciam', 'talvez', 'deve', 'não', 'suavemente', 'estar', 'estão',
]
export const PT_AGENT_VERBS = [
  'convida', 'convidam', 'convidava', 'convidou', 'convidar', 'convidando', 'traz', 'trazem',
  'trazia', 'trouxe', 'trazido', 'trazer', 'trazendo', 'pede', 'pedem', 'pedia', 'pediu',
  'pedir', 'pedindo', 'oferece', 'oferecem', 'oferecia', 'ofereceu', 'oferecido', 'oferecer',
  'oferecendo', 'envolve', 'envolvem', 'envolvia', 'envolver', 'envolvendo', 'abraça', 'abraçam',
  'lembra', 'lembram', 'lembrava', 'lembrar', 'lembrando', 'ensina', 'ensinam', 'ensinava',
  'ensinar', 'chama', 'chamam', 'chamava', 'chamar', 'chamando', 'quer', 'querem', 'queria',
  'dá', 'dão', 'dava', 'deu', 'dar', 'dando', 'empurra', 'empurram', 'empurrava', 'empurrar',
  'pergunta', 'perguntam', 'sussurra', 'sussurram', 'sussurrar', 'sussurrando', 'puxa', 'puxam',
  'exige', 'exigem', 'diz', 'dizem', 'dizia', 'segura', 'seguram', 'segurando', 'carrega',
  'carregam', 'carregava', 'carregando', 'ecoa', 'ecoam', 'ecoava', 'ecoar', 'ecoando',
]

const PT_READER_SUBJECTS = ['você', 'voce', 'tu', 'tens', 'consegues']
// `abrir` is deliberately absent — see outsideWorldGivesNounPattern.
const PT_GIVING_VERBS = [
  'oferecer', 'oferece', 'oferecem', 'oferecia', 'ofereceu', 'oferecido', 'oferecendo', 'dar',
  'dá', 'dão', 'dava', 'deu', 'dado', 'dando', 'trazer', 'traz', 'trazem', 'trazia', 'trouxe',
  'trazido', 'trazendo', 'conceder', 'concede', 'concedeu', 'concedido', 'presentear',
  'presenteou', 'proporcionar', 'proporciona', 'proporcionam', 'proporcionava',
  'proporcionou', 'proporcionado',
]
const PT_INDEFINITES = ['um', 'uma']
const PT_GIFT_NOUNS = [
  'espaço', 'espaco', 'respiro', 'pausa', 'alívio', 'alivio', 'momento', 'instante', 'descanso',
  'trégua', 'tregua', 'folga', 'margem', 'refúgio', 'refugio', 'calma', 'quietude', 'sossego',
]
export const PT_GIVES_NOUN = outsideWorldGivesNounPattern({
  readerSubjects: PT_READER_SUBJECTS,
  fillers: PT_FILLERS,
  verbs: PT_GIVING_VERBS,
  indefinites: PT_INDEFINITES,
  gifts: PT_GIFT_NOUNS,
})

export const PT_RELEASE_PLATITUDE = buildBoundedRegExp(
  '(?:deixar\\s+ir|deixe\\s+ir|soltar|largar)\\s+o\\s+que\\s+j[áa]\\s+n[ãa]o\\s+(?:te\\s+)?(?:serve|precisa|soma|faz\\s+falta)',
  'iu',
)

export const PT_NOMINALISED = nominalisedActPattern(
  ['essa', 'esta', 'esse', 'este', 'aquela', 'aquele', 'sua', 'seu'],
  ['resistência', 'evitação', 'bloqueio', 'procrastinação', 'necessidade\\s+de\\s+controlar'],
)
