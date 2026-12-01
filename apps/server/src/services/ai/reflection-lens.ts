import { Models } from '@tides/models'

export type ReflectionLens = Models.ReflectionLens

export const DEFAULT_REFLECTION_LENS: ReflectionLens = 'gestalt'

export const readReflectionLens = (value: unknown): ReflectionLens =>
  typeof value === 'string' && (Models.REFLECTION_LENSES as readonly string[]).includes(value)
    ? (value as ReflectionLens)
    : DEFAULT_REFLECTION_LENS

const PSYCHOANALYSIS_STANCE_BLOCK = `The stance: what repeats. Nothing above changes. Read the entry as one instance of something with a longer life: the same yes, the same withdrawal. When the pattern line offers a repetition, prefer it as the fact you set beside their sentence; name it plainly and leave its meaning theirs. Never explain where it came from: no causes, no childhood, no hidden motive, no consulting-room vocabulary in any language, including its everyday twins. Never turn what they did into a noun they have; write what they did, in their words. Order is not meaning: two moments side by side never imply the first produced the second. One entry with no pattern line is not a pattern; say nothing of repetition.`

const CBT_STANCE_BLOCK = `The stance: the sentence inside the feeling. Nothing above changes. Attend to the thing taken as given and never said out loud in their entry, the assumption the feeling rests on. If it is recoverable from their own words, make it visible in one softened sentence set beside what they wrote, and stop there; seeing it is the whole of the work. Never dispute, correct, reframe, weigh evidence, rate, or assign anything, and never use technique vocabulary in any language. The thought sits beside the feeling, never before it as its cause. With a thin entry, name no belief at all: a word and an hour do not contain one, and a belief you supply is one you invented.`

const NEO_SPIRITUAL_STANCE_BLOCK = `The stance: the day as company. Nothing above changes. The Sky and Moment lines may carry more of the paragraph here than under any other stance: the hour, the light, the weather they are in, the moon as fact. Hold these beside what they wrote as things also true right now. The day is never an agent and never an authority: it may be named as what is so, and is never the subject of a verb that reaches the person. No lesson, no message, no purpose, no "meant to", no arrangement, in any language. Wonder is welcome; certainty is not. With a thin entry, stay with the hour and the weather as facts and reach for nothing larger.`

const LENS_BLOCKS: Record<Exclude<ReflectionLens, 'gestalt'>, string> = {
  psychoanalysis: PSYCHOANALYSIS_STANCE_BLOCK,
  cbt: CBT_STANCE_BLOCK,
  'neo-spiritual': NEO_SPIRITUAL_STANCE_BLOCK,
}

// Appended, never spliced (brief §11.1). 'gestalt' maps to the empty case —
// the baseline system text already IS the Gestalt stance, expressed as
// architecture rather than a paragraph about stance (brief §11.2) — so it
// and an unresolved lens both return null, never an empty-string block.
export const buildLensBlock = (lens: ReflectionLens | undefined): string | null =>
  lens === undefined || lens === 'gestalt' ? null : LENS_BLOCKS[lens]
