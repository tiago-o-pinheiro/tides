
import type { Models } from '@tides/models'

export type ParsedInsight = {
  title: string
  body: string
}

export const parseInsight = (
  insight: Models.InsightItem | null | undefined,
): ParsedInsight | null => {
  if (!insight) return null
  const rawTitle = typeof insight.title === 'string' ? insight.title.trim() : ''
  const rawBody = typeof insight.body === 'string' ? insight.body.trim() : ''
  if (rawTitle.length === 0 && rawBody.length === 0) return null

  if (rawTitle.length === 0) {
    const [first, ...rest] = rawBody.split('\n').filter((line) => line.trim().length > 0)
    if (first && rest.length > 0) {
      return { title: first.trim(), body: rest.join(' ').trim() }
    }
    return { title: '—', body: rawBody }
  }

  if (rawBody.length === 0) {
    return { title: rawTitle, body: '' }
  }
  return { title: rawTitle, body: rawBody }
}
