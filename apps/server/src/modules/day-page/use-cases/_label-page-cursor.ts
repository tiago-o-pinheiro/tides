import type { LabelPageCursor } from '../repositories/label-mention.repository'

export const encodeLabelPageCursor = (cursor: LabelPageCursor): string =>
  Buffer.from(JSON.stringify([cursor.capturedAt.toISOString(), cursor.id])).toString('base64url')

export const decodeLabelPageCursor = (raw: string): LabelPageCursor | null => {
  try {
    const parsed: unknown = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'))
    if (!Array.isArray(parsed) || parsed.length !== 2) return null
    const [iso, id] = parsed as unknown[]
    if (typeof iso !== 'string' || typeof id !== 'string' || id.length === 0) return null
    const capturedAt = new Date(iso)
    return Number.isNaN(capturedAt.getTime()) ? null : { capturedAt, id }
  } catch {
    return null
  }
}
