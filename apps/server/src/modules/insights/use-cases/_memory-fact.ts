import { createHash } from 'node:crypto'
import type { FastifyBaseLogger } from 'fastify'
import type { SupportedLocale } from '@tides/translations'
import { getMemoryExtraction } from '../../../services/ai/get-memory-extraction'
import type { AiMemoryBlock } from '../../../services/ai/parse-ai-json'
import type { ReflectionLens } from '../../../services/ai/reflection-lens'
import { screenBorrowedKeywords } from '../../../services/ai/screen-borrowed-keywords'
import { screenBorrowedThread } from '../../../services/ai/screen-borrowed-thread'
import {
  UserMemoryFactRepository,
  type RecordMemoryFactInput,
} from '../repositories/user-memory-fact.repository'
import { labelledFactOf, loadKnownNames } from '../../day-page/use-cases/label-aware-fact'
import { recordEntryLabels } from '../../day-page/use-cases/record-entry-labels'
import { assembleMemoryContext, renderedThreadPhrases } from './assemble-memory-context'

export const loadPriorThreadPhrases = async (
  userId: string,
  now: Date,
  excludeMoodEntryId: string,
  log?: FastifyBaseLogger | undefined,
): Promise<string[]> => {
  try {
    const context = await assembleMemoryContext(userId, now, { excludeMoodEntryId })
    return renderedThreadPhrases(context)
  } catch (err) {
    log?.warn({ err }, '[ai:dispatch] prior thread phrases unavailable')
    return []
  }
}

export const recordMemoryFact = async (
  input: RecordMemoryFactInput,
  log?: FastifyBaseLogger | undefined,
): Promise<RecordMemoryFactInput> => {
  try {
    return await new UserMemoryFactRepository().recordWithoutRemovedThemes(input)
  } catch (err) {
    log?.warn({ err }, '[ai:dispatch] memory fact write failed')
    return input
  }
}

// The daily call reads the injected memory block and the entry in one prompt,
// so every user-language field it hands back has two possible provenances. Both
// screens run here, on one text, against one injected corpus: a fact is never
// persisted from a path that skipped either of them.
export type ScreenedMemoryFactInput = {
  userId: string
  moodEntryId: string
  descriptor: string
  reflection: string
  injectedPhrases: readonly string[]
  memory: AiMemoryBlock
  lens: ReflectionLens
  log?: FastifyBaseLogger | undefined
}

export const screenedMemoryFact = (input: ScreenedMemoryFactInput): RecordMemoryFactInput => {
  const entryText = `${input.descriptor} ${input.reflection}`

  return {
    userId: input.userId,
    moodEntryId: input.moodEntryId,
    keywords: screenBorrowedKeywords({
      keywords: input.memory.keywords,
      entryText,
      injectedPhrases: input.injectedPhrases,
      moodEntryId: input.moodEntryId,
      log: input.log,
    }),
    moodSignal: input.memory.moodSignal,
    themes: input.memory.themes,
    openThread: screenBorrowedThread({
      openThread: input.memory.openThread,
      entryText,
      injectedPhrases: input.injectedPhrases,
      moodEntryId: input.moodEntryId,
      log: input.log,
    }),
    lens: input.lens,
  }
}

export const factForEntry = (
  fact: RecordMemoryFactInput,
  hasWriting: boolean,
): RecordMemoryFactInput | null => {
  if (hasWriting) return fact
  if (fact.moodSignal === null) return null
  return { ...fact, keywords: [], themes: [], openThread: null }
}

export type ExtractMemoryFactInput = {
  surface: 'daily' | 'mindset'
  userId: string
  entry: { id: string; descriptor: string; intensity: number; reflection: string }
  writtenIn: SupportedLocale | null
  lens: ReflectionLens
  priorThreadPhrases: readonly string[]
  entryLabels?: boolean
  log?: FastifyBaseLogger | undefined
}

export const extractMemoryFact = async (
  input: ExtractMemoryFactInput,
): Promise<RecordMemoryFactInput | null> => {
  const reflection = input.surface === 'daily' ? input.entry.reflection : ''
  const hasWriting = reflection.trim().length > 0
  const labelling = input.entryLabels === true && hasWriting
  const knownNames = labelling ? await loadKnownNames(input.userId, input.log) : []
  let block: AiMemoryBlock | null
  try {
    block = await getMemoryExtraction(
      {
        descriptor: input.entry.descriptor,
        intensity: input.entry.intensity,
        reflection,
        writtenIn: input.writtenIn,
        ...(labelling ? { entryLabels: { knownNames } } : {}),
      },
      input.log,
      input.surface === 'daily' ? 'memory-daily' : 'memory-mindset',
    )
  } catch (err) {
    input.log?.warn(
      { event: 'ai.memory.extraction_failed', surface: input.surface, moodEntryId: input.entry.id, err },
      'Memory extraction call failed; this entry keeps no fact',
    )
    return null
  }
  if (block === null) return null

  const fact = factForEntry(
    screenedMemoryFact({
      userId: input.userId,
      moodEntryId: input.entry.id,
      descriptor: input.entry.descriptor,
      reflection,
      injectedPhrases: input.priorThreadPhrases,
      memory: block,
      lens: input.lens,
      log: input.log,
    }),
    hasWriting,
  )
  if (fact === null) return null
  fact.sourceTextHash = createHash('md5').update(reflection).digest('hex')
  if (!labelling) return recordMemoryFact(fact, input.log)
  const recorded = await recordMemoryFact(labelledFactOf(fact), input.log)
  await recordEntryLabels({ userId: input.userId, moodEntryId: input.entry.id, block, log: input.log })
  return recorded
}
