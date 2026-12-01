import type { AiMemoryBlock, AiMemoryNamedMention } from '../../../services/ai/parse-ai-json'
import { findMention, spanOfMention } from './find-mention'
import { labelKey } from './label-key'

export type NamedKind = 'person' | 'place'

export type Candidate = {
  kind: 'theme' | NamedKind
  key: string
  name: string | null
  mention: string
  span: string
}
type NamedCandidate = { kind: NamedKind; key: string; name: string; mention: string; span: string }
type ThemeCandidate = { key: string; mention: string; span: string }

const themeCandidates = (reflection: string, block: AiMemoryBlock): ThemeCandidate[] =>
  Object.entries(block.themeWords ?? {}).flatMap(([key, words]) => {
    if (!block.themes.includes(key)) return []
    const found = findMention(reflection, words)
    return found === null
      ? []
      : [{ key, mention: found.text, span: spanOfMention(reflection, found) }]
  })

const namedCandidates = (
  reflection: string,
  kind: NamedKind,
  items: readonly AiMemoryNamedMention[] | undefined,
): NamedCandidate[] =>
  (items ?? []).flatMap((item) => {
    const found = findMention(reflection, item.mention)
    const key = labelKey(item.name)
    if (found === null || key.length === 0) return []
    return [
      {
        kind,
        key,
        name: item.name.trim(),
        mention: found.text,
        span: spanOfMention(reflection, found),
      },
    ]
  })

const compareCandidates = (left: Candidate, right: Candidate): number => {
  if (left.kind !== right.kind) return left.kind < right.kind ? -1 : 1
  if (left.key === right.key) return 0
  return left.key < right.key ? -1 : 1
}

export const labelCandidates = (text: string, block: AiMemoryBlock): Candidate[] =>
  [
    ...themeCandidates(text, block).map((theme) => ({
      ...theme,
      kind: 'theme' as const,
      name: null,
    })),
    ...namedCandidates(text, 'person', block.people),
    ...namedCandidates(text, 'place', block.places),
  ].sort(compareCandidates)
