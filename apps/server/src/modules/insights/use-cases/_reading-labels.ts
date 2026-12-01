import type { FastifyBaseLogger } from 'fastify'
import type { SupportedLocale } from '@tides/translations'
import { labelNameOf } from '../../day-page/lib/label-name'
import {
  LabelMentionRepository,
  type LiveEntriesMention,
} from '../../day-page/repositories/label-mention.repository'
import { READING_LABELS_MAX } from '../../../services/ai/reading/build-reading-prompt'
import type { ReadingLabelRef } from './_reading-passages'

export type LabelledEntry = { id: string; reflection: string; themes: readonly string[] }

const holdsMentionText = (reflection: string, mention: LiveEntriesMention): boolean =>
  reflection.includes(mention.span) && reflection.includes(mention.mention)

export const liveLabelRefs = (
  entry: LabelledEntry,
  mentions: readonly LiveEntriesMention[],
): ReadingLabelRef[] => {
  const themeKeys = new Set(entry.themes)
  return mentions
    .filter((mention) => mention.moodEntryId === entry.id)
    .filter((mention) => mention.label.kind !== 'theme' || themeKeys.has(mention.label.key))
    .filter((mention) => holdsMentionText(entry.reflection, mention))
    .map((mention) => ({
      id: mention.label.id,
      kind: mention.label.kind,
      key: mention.label.key,
      display: mention.label.display,
      phrases: [mention.mention, mention.label.display ?? ''].filter((phrase) => phrase.trim().length > 0),
    }))
}

export const loadLiveLabelRefs = async (
  userId: string,
  entries: readonly LabelledEntry[],
  log?: FastifyBaseLogger | undefined,
): Promise<Map<string, ReadingLabelRef[]>> => {
  try {
    const mentions = await new LabelMentionRepository().liveForEntries(
      userId,
      entries.map((entry) => entry.id),
    )
    return new Map(entries.map((entry) => [entry.id, liveLabelRefs(entry, mentions)]))
  } catch (err) {
    log?.warn({ err }, '[ai:dispatch] reading labels read failed')
    return new Map()
  }
}

export const labelNamesOf = (labels: readonly ReadingLabelRef[], locale: SupportedLocale): string[] => {
  const names = labels.flatMap((label) => {
    const name = labelNameOf(label, locale)
    return name === null ? [] : [name]
  })
  return [...new Set(names)].slice(0, READING_LABELS_MAX)
}
