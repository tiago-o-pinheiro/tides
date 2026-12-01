import { buildBoundedRegExp } from './lexicon-term-match'
import {
  anyOf,
  determinedSubject,
  nominalisedActPattern,
  outsideWorldGivesNounPattern,
  subjectAlternatives,
} from './register-phrase-builders'

// `this hour` is deliberately unreachable: §2's move 2 offers "what this hour is
// and isn't asking of them" as a sanctioned shape, and a counter that fired on
// the prompt's own move would be noise, not telemetry. So `hour` never joins the
// generic noun list — it takes the definite article only.
const EN_DETERMINERS = ['the', 'a', 'an', 'this', 'that']
const EN_SUBJECT_NOUNS = [
  'day', 'night', 'evening', 'morning', 'afternoon', 'weather', 'rain', 'sky', 'light', 'season',
  'air', 'breeze', 'wind', 'cold', 'heat', 'warmth', 'temperature', 'sun', 'water',
]
export const EN_SUBJECT = subjectAlternatives([
  determinedSubject(EN_DETERMINERS, EN_SUBJECT_NOUNS),
  'the\\s+hour',
  'today',
  'tonight',
])
export const EN_FILLERS = [
  'may', 'might', 'can', 'could', 'will', 'would', 'has', 'have', 'had', 'been', 'seems',
  'seem', 'to', 'does', 'did', 'already', 'still', 'just', 'perhaps', 'maybe', 'not',
  'quietly', 'gently', 'softly',
]
export const EN_AGENT_VERBS = [
  'offer', 'offers', 'offered', 'offering', 'bring', 'brings', 'brought', 'bringing',
  'invite', 'invites', 'invited', 'inviting', 'wrap', 'wraps', 'wrapped', 'wrapping',
  'remind', 'reminds', 'reminded', 'reminding', 'push', 'pushes', 'pushed', 'pushing',
  'ask', 'asks', 'asked', 'asking', 'want', 'wants', 'wanted', 'wanting', 'hold', 'holds',
  'held', 'holding', 'give', 'gives', 'gave', 'giving', 'teach', 'teaches', 'taught', 'teaching',
  'arrange', 'arranges', 'arranged', 'mean', 'means', 'meant', 'carry', 'carries', 'carried',
  'carrying', 'call', 'calls', 'called', 'calling', 'send', 'sends', 'sent', 'sending',
  'whisper', 'whispers', 'whispered', 'whispering', 'urge', 'urges', 'urged', 'urging',
  'pull', 'pulls', 'pulled', 'pulling', 'echo', 'echoes', 'echoed', 'echoing',
]
export const EN_PARTICLES = ['on', 'off', 'out', 'up', 'over', 'through', 'along', 'away', 'by', 'in']

// English has no clitic, so a participial phrase reaches the reader across a
// comma the modifier window cannot cross ("like the air at 24°C, inviting you
// to be present"). It stays tied to an outside-world subject on purpose: "what
// this heaviness is asking you to feel" and "that heaviness lingers, inviting
// you" are the reader's own state, which check 23 does not refuse.
const EN_AGENT_PARTICIPLES = [
  'offering', 'bringing', 'inviting', 'wrapping', 'reminding', 'pushing', 'asking', 'holding',
  'giving', 'teaching', 'carrying', 'calling', 'sending', 'whispering', 'urging', 'pulling',
  'echoing',
]
export const EN_PARTICIPLE_REACHING_READER = buildBoundedRegExp(
  `(?:${EN_SUBJECT})[^.,;!?]{0,40}?,\\s+(?:${anyOf(EN_AGENT_PARTICIPLES)})\\s+you`,
  'iu',
)

const EN_READER_SUBJECTS = ['you', 'your']
// `open` is deliberately absent — see outsideWorldGivesNounPattern.
const EN_GIVING_VERBS = [
  'offer', 'offers', 'offered', 'offering', 'give', 'gives', 'giving', 'gave', 'given',
  'bring', 'brings', 'bringing', 'brought', 'grant', 'grants', 'granted', 'granting',
  'hand', 'hands', 'handed', 'handing',
]
const EN_INDEFINITES = ['a', 'an']
const EN_GIFT_NOUNS = [
  'space', 'pause', 'breath', 'breather', 'relief', 'respite', 'moment', 'break', 'rest',
  'reprieve', 'calm', 'stillness',
]
export const EN_GIVES_NOUN = outsideWorldGivesNounPattern({
  readerSubjects: EN_READER_SUBJECTS,
  fillers: EN_FILLERS,
  verbs: EN_GIVING_VERBS,
  indefinites: EN_INDEFINITES,
  gifts: EN_GIFT_NOUNS,
})

export const EN_RELEASE_PLATITUDE = buildBoundedRegExp(
  "(?:let(?:ting)?\\s+go\\s+of|releas(?:e|ing))\\s+what(?:ever)?\\s+(?:no\\s+longer\\s+serves?|has\\s+built\\s+up|does\\s+not\\s+serve|doesn['’]t\\s+serve)",
  'iu',
)

export const EN_NOMINALISED = nominalisedActPattern(
  ['that', 'this', 'your'],
  ['resistance', 'avoidance', 'block', 'holding\\s+back', 'reluctance', 'procrastination', 'need\\s+to\\s+control'],
)
