import type { SupportedLocale } from '@tides/translations'
import { appendSystemSegments, type MemoryPrompt } from '../build-prompt'
import { buildMindsetExtractionRider, type MindsetPromptInput } from '../build-mindset-prompt'
import { holdsChosenWord, intensityLabel, momentLine } from '../daily-prompt-lines'
import { buildReadingMindsetSystemBase } from './reading-prompt-text'

export const READING_MINDSET_RECENT_TITLES_MAX = 6

export type ReadingMindsetExtras = {
  recentTitles: readonly string[]
  returningTo?: string | null
}

export const buildReadingMindsetSystemMessage = (
  locale: SupportedLocale,
  memory?: MemoryPrompt,
): string => {
  const base = buildReadingMindsetSystemBase(locale)
  return memory?.requestExtraction === true
    ? appendSystemSegments(buildMindsetExtractionRider(), base)
    : base
}

const quoted = (value: string | null): string => (value ? `"${value}"` : 'null')

export const buildReadingMindsetPrompt = (
  input: MindsetPromptInput,
  extras: ReadingMindsetExtras,
): string => {
  const moment = momentLine(input.moment, input.locale)
  const recentTitles = extras.recentTitles.slice(0, READING_MINDSET_RECENT_TITLES_MAX)
  const holdsMood = holdsChosenWord(input.moodWord)
  return [
    holdsMood ? `mood_word: "${input.moodWord}"` : null,
    holdsMood ? `mood_intensity: ${intensityLabel(input.moodIntensity)}` : null,
    `time_of_day: ${input.timeOfDay}`,
    moment ? moment.replace(/^Moment: /, 'moment: ') : null,
    input.sky ? `sky: ${input.sky}` : null,
    extras.returningTo ? `returning_to: "${extras.returningTo}"` : null,
    recentTitles.length > 0 ? `recent_titles: ${recentTitles.map((title) => `"${title}"`).join(' · ')}` : null,
    `inner_quality: ${quoted(input.signTheme)}`,
    `life_area: ${quoted(input.lifeArea)}`,
    `phase_tone: ${quoted(input.phaseTone)}`,
  ]
    .filter((line): line is string => line !== null)
    .join('\n')
}
