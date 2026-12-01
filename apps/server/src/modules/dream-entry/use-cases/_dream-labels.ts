import type { Models } from '@tides/models'
import { DreamLabelMentionRepository } from '../repositories/dream-label-mention.repository'

export const dreamLabels = async (
  userId: string,
  ids: string[],
): Promise<Map<string, Models.EntryLabel[]>> => {
  const result = new Map<string, Models.EntryLabel[]>()
  if (ids.length === 0) return result
  for (const row of await new DreamLabelMentionRepository().liveForDreams(userId, ids)) {
    if (!row.dreamEntry.text.includes(row.span) || !row.dreamEntry.text.includes(row.mention))
      continue
    const labels = result.get(row.dreamEntryId) ?? []
    labels.push({
      labelId: row.label.id,
      kind: row.label.kind,
      key: row.label.key,
      display: row.label.display,
      span: row.span,
    })
    result.set(row.dreamEntryId, labels)
  }
  return result
}
