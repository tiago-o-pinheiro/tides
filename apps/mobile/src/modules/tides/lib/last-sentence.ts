import { firstSentence } from '../echoes/lib/first-sentence'

const LINE_BREAK = /\n+/
const WHITESPACE_RUN = /\s+/g
const HAS_WORD = /[\p{L}\p{N}]/u

const sentencesOf = (paragraph: string): string[] => {
  const sentences: string[] = []
  let rest = paragraph.trim()
  while (rest.length > 0) {
    const sentence = firstSentence(rest)
    sentences.push(sentence)
    rest = rest.slice(sentence.length).trim()
  }
  return sentences
}

export const lastSentenceOf = (text: string): string | null => {
  const sentences = text
    .split(LINE_BREAK)
    .flatMap(sentencesOf)
    .filter((sentence) => HAS_WORD.test(sentence))
  const last = sentences[sentences.length - 1]
  return last === undefined ? null : last.replace(WHITESPACE_RUN, ' ')
}
