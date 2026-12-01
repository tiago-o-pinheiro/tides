import type { SupportedLocale } from '@tides/translations'
import { appendSystemSegments } from '../build-prompt'
import {
  momentLine,
  skyLine,
  wordLine,
  type MomentForPrompt,
  type MoonForPrompt,
  type SkyForPrompt,
  type WeatherForPrompt,
} from '../daily-prompt-lines'
import type { ReflectionLens } from '../reflection-lens'
import {
  READING_CBT_STANCE_BLOCK,
  READING_NEO_SPIRITUAL_STANCE_BLOCK,
  READING_PSYCHOANALYSIS_STANCE_BLOCK,
  buildDailyReadingSystemBase,
  dailyReadingClosingTail,
} from './reading-prompt-text'
import { READING_EARLIER_HEADER } from './reading-exemplars'

export const READING_PROMPT_VERSION = 'reading-v3'

export type ReadingSize = 'short' | 'medium' | 'long'

export const READING_SIZE_SHORT_MAX_WORDS = 35
export const READING_SIZE_MEDIUM_MAX_WORDS = 150

export const readingWordCount = (text: string): number =>
  text
    .trim()
    .split(/\s+/u)
    .filter((word) => word.length > 0).length

export const readingSizeOf = (reflection: string): ReadingSize => {
  const words = readingWordCount(reflection)
  if (words <= READING_SIZE_SHORT_MAX_WORDS) return 'short'
  if (words <= READING_SIZE_MEDIUM_MAX_WORDS) return 'medium'
  return 'long'
}

export type ReadingPassage = {
  letter: string
  when: string
  dream?: boolean
  sentences: readonly string[]
}

export type RecentReading = {
  title: string
  began: string
  asked?: string | null
}

export type ReturningTo = {
  label: string
  keptWhen: string
}

export const READING_LABELS_MAX = 6

export type ResumedThread = {
  label: string
}

export type DailyReadingPromptInput = {
  locale: SupportedLocale
  descriptor: string
  intensity: number
  reflection: string
  weather: WeatherForPrompt | null
  moonPhase: MoonForPrompt | null
  moment?: MomentForPrompt | null
  sky?: SkyForPrompt | null
  returningTo?: ReturningTo | null
  resumedThread?: ResumedThread | null
  labels?: readonly string[]
  earlier: readonly ReadingPassage[]
  recentReadings: readonly RecentReading[]
}

const READING_LENS_BLOCKS: Record<Exclude<ReflectionLens, 'gestalt'>, string> = {
  psychoanalysis: READING_PSYCHOANALYSIS_STANCE_BLOCK,
  cbt: READING_CBT_STANCE_BLOCK,
  'neo-spiritual': READING_NEO_SPIRITUAL_STANCE_BLOCK,
}

export const buildReadingLensBlock = (lens: ReflectionLens | undefined): string | null =>
  lens === undefined || lens === 'gestalt' ? null : READING_LENS_BLOCKS[lens]

export const buildDailyReadingSystemMessage = (
  locale: SupportedLocale,
  lens?: ReflectionLens,
): string => appendSystemSegments(buildDailyReadingSystemBase(locale), buildReadingLensBlock(lens))

export const passageRef = (letter: string, index: number): string => `${letter}${index + 1}`

const passageLines = (passage: ReadingPassage): string[] => [
  `[${passage.letter}] ${passage.when}${passage.dream === true ? ' · dream' : ''}`,
  ...passage.sentences.map((sentence, index) => `${passageRef(passage.letter, index)} "${sentence}"`),
]

const recentReadingLine = (reading: RecentReading): string => {
  const asked =
    reading.asked === undefined
      ? ''
      : ` · asked ${reading.asked === null ? 'none' : `"${reading.asked}"`}`
  return `- title "${reading.title}" · began "${reading.began}"${asked}`
}

export const READING_QUESTION_OPENING_WORDS = 3
export const READING_TITLE_OPENING_WORDS = 2

const openingWords = (text: string, count: number): string =>
  text
    .trim()
    .split(/\s+/u)
    .slice(0, count)
    .join(' ')
    .replace(/\p{P}+$/u, '')

const distinctOpenings = (texts: readonly string[], count: number): string[] => {
  const seen = new Set<string>()
  return texts.flatMap((text) => {
    const opening = openingWords(text, count)
    const key = opening.toLocaleLowerCase()
    if (opening.length === 0 || seen.has(key)) return []
    seen.add(key)
    return [opening]
  })
}

export type ReadingOpenings = { questions: string[]; titles: string[] }

export const readingOpeningsToAvoid = (recent: readonly RecentReading[]): ReadingOpenings => ({
  questions: distinctOpenings(
    recent.flatMap((reading) => (typeof reading.asked === 'string' ? [reading.asked] : [])),
    READING_QUESTION_OPENING_WORDS,
  ),
  titles: distinctOpenings(
    recent.map((reading) => reading.title),
    READING_TITLE_OPENING_WORDS,
  ),
})

const quotedList = (openings: readonly string[]): string => openings.map((opening) => `"${opening}"`).join(' · ')

const openingsBlock = (recent: readonly RecentReading[]): string | null => {
  const { questions, titles } = readingOpeningsToAvoid(recent)
  const lines = [
    questions.length > 0 ? `- questions: ${quotedList(questions)}` : null,
    titles.length > 0 ? `- titles: ${quotedList(titles)}` : null,
  ].filter((line): line is string => line !== null)
  return lines.length === 0 ? null : ['Openings to avoid:', ...lines].join('\n')
}

const resumedThreadLine = (thread: ResumedThread): string =>
  `For this resumed entry, "Retomando: ${thread.label}" identifies a thread they chose to return to; it qualifies the Returning to rule above: begin with what today's words say about that thread only if today's writing actually concerns the same matter, otherwise leave the thread out without mentioning the mismatch. The label supplies no new event, feeling, progress or resolution. Never force a connection from a shared person, place or broad theme, never copy the "Retomando" marker into the reading, and never create an echo without an actual supplied earlier passage and a valid sentence ref.`

const labelsLine = (labels: readonly string[] | undefined): string | null => {
  const names = (labels ?? []).map((name) => name.trim()).filter((name) => name.length > 0)
  return names.length === 0 ? null : `Labels: ${names.slice(0, READING_LABELS_MAX).join(' · ')}`
}

export const buildDailyReadingPrompt = (input: DailyReadingPromptInput): string => {
  const reflection = input.reflection.trim()
  const header = [
    momentLine(input.moment, input.locale),
    wordLine(input.descriptor, input.intensity),
    `Size: ${readingSizeOf(reflection)}`,
    skyLine(input.weather, input.sky, input.moonPhase, input.locale),
    input.returningTo
      ? `Returning to (they chose this): "${input.returningTo.label}", kept ${input.returningTo.keptWhen}`
      : null,
    labelsLine(input.labels),
  ].filter((line): line is string => line !== null)

  const blocks = [header.join('\n'), `Today they wrote:\n<<<\n${reflection}\n>>>`]
  if (input.resumedThread) blocks.push(resumedThreadLine(input.resumedThread))
  if (input.earlier.length > 0) {
    blocks.push(
      [
        READING_EARLIER_HEADER,
        ...input.earlier.flatMap(passageLines),
      ].join('\n'),
    )
  }
  if (input.recentReadings.length > 0) {
    blocks.push(
      ['Recent readings (yours, for you only):', ...input.recentReadings.map(recentReadingLine)].join('\n'),
    )
  }
  const openings = openingsBlock(input.recentReadings)
  if (openings !== null) blocks.push(openings)
  blocks.push(dailyReadingClosingTail(input.locale))
  return blocks.join('\n\n')
}
