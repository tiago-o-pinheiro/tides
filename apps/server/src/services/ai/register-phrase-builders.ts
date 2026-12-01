import { buildBoundedRegExp } from './lexicon-term-match'

export const anyOf = (alternatives: readonly string[]): string => alternatives.join('|')

// Check 23 mechanically: an outside-world subject, then an agent verb reaching
// the reader. Two windows sit between them. The modifier window takes any word
// token, which is what lets a modified subject NP reach its verb ("the
// afternoon sun may have wrapped", "o ar fresco dessa noite pode estar
// trazendo") and what carries a Romance enclitic riding on the auxiliary ("la
// pluja pot haver-te portat"). It cannot cross a comma or a full stop, because
// punctuation is outside its character class. The filler window that follows is
// the narrow one — modals, auxiliaries, hedges — so the two together stay
// tighter than a single wide gap would be. The trailing particle guard keeps
// intransitive English ("the day carried on", "the rain held off") out; those
// state a fact and are allowed.
const MODIFIER_WINDOW = `(?:\\s+[\\p{L}\\p{N}][\\p{L}\\p{N}'’-]*){0,4}`

export const outsideWorldActsPattern = (
  subject: string,
  fillers: readonly string[],
  verbs: readonly string[],
  particles: readonly string[] = [],
): RegExp => {
  const tail = particles.length > 0 ? `(?!\\s+(?:${anyOf(particles)})(?![\\p{L}\\p{N}]))` : ''
  return buildBoundedRegExp(
    `(?:${subject})${MODIFIER_WINDOW}(?:\\s+(?:${anyOf(fillers)})){0,3}\\s+(?:${anyOf(verbs)})${tail}`,
    'iu',
  )
}

export const clauseWithClitic = (
  clitics: readonly string[],
  fillers: readonly string[],
  verbs: readonly string[],
): RegExp =>
  buildBoundedRegExp(
    `(?:${anyOf(clitics)})(?:\\s+(?:${anyOf(fillers)})){0,2}\\s+(?:${anyOf(verbs)})`,
    'iu',
  )

// A determiner and a head noun, rather than a fixed list of phrases, so an
// indefinite subject reaches the same verbs as a definite one ("un aire que
// invita" is the shape "el aire invita" always was). The optional plural "s"
// covers "los días parecían invitar" without a second noun list.
export const determinedSubject = (
  determiners: readonly string[],
  nouns: readonly string[],
  elisions: readonly string[] = [],
): string => {
  const spaced = `(?:${anyOf(determiners)})\\s+`
  const head = elisions.length > 0 ? `(?:${spaced}|(?:${anyOf(elisions)}))` : spaced
  return `${head}(?:${anyOf(nouns)})s?`
}

export const subjectAlternatives = (alternatives: readonly string[]): string =>
  `(?:${anyOf(alternatives)})`

// Check 23 again, reached through a direct object. The two patterns above both
// start from the subject, and that is what this shape walks around: the giver is
// as often an act or an event ("la conversa", "compartir-ho", "this task") as it
// is the weather, and it commonly sits behind a comma the modifier window cannot
// cross. The verb then lands on a noun — a space, a pause, a breath — and the
// reader receives it anyway. So this one anchors on the collocation instead: an
// agent verb of giving, an indefinite article, and the container of relief being
// handed over. The article is indefinite on purpose; a definite noun phrase is
// usually the sentence's topic rather than a gift.
//
// The reader giving it to themselves is the one reading check 23 allows, so a
// second-person subject reaching the verb disqualifies the match. It reaches it
// through the filler vocabulary only — never through an arbitrary word — so a
// relative clause between the two ("algo que has dicho puede traer un alivio")
// still counts as the outside world acting.
//
// `abrir` / `obrir` / `open` are deliberately absent from the verb lists. Alone
// among the giving verbs, their object is as often the reader's own act as the
// world's gift — "você conseguiu abrir um espaço para a conversa" is the reader
// opening it, and no guard short of a parser separates that from "la conversa
// pot obrir un espai". Losing both readings is cheaper than reporting the first.
const READER_DATIVE = `(?:(?<=r|ndo|nt)[-’']?(?:te|li|lhe)|\\s+you)?`
const GIFT_QUALIFIER_WINDOW = `(?:\\s+[\\p{L}][\\p{L}'’-]*(?:\\s+(?:de|do|da|of)|\\s*d[’'])?){0,1}`

export const outsideWorldGivesNounPattern = ({
  readerSubjects,
  fillers,
  verbs,
  indefinites,
  gifts,
}: {
  readerSubjects: readonly string[]
  fillers: readonly string[]
  verbs: readonly string[]
  indefinites: readonly string[]
  gifts: readonly string[]
}): RegExp =>
  buildBoundedRegExp(
    `(?<!(?:${anyOf(readerSubjects)})(?:\\s+(?:${anyOf(fillers)}))*\\s)` +
      `(?:${anyOf(verbs)})${READER_DATIVE}\\s+(?:${anyOf(indefinites)})` +
      `${GIFT_QUALIFIER_WINDOW}\\s+(?:${anyOf(gifts)})`,
    'iu',
  )

// Check 26 fires on a determiner the reader is being handed as a property —
// "essa resistência", "your avoidance". A felt quality carried by an indefinite
// article ("a tiredness", "una tensión") cannot reach this shape, and the nouns
// the base *encourages* are deliberately absent from the noun lists.
export const nominalisedActPattern = (
  determiners: readonly string[],
  nouns: readonly string[],
): RegExp =>
  buildBoundedRegExp(`(?:${anyOf(determiners)})\\s+(?:${anyOf(nouns)})`, 'iu')
