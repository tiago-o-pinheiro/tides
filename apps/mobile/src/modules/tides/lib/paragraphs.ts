export const PARAGRAPH_SPLIT = /\n\s*\n/

export const splitParagraphs = (body: string): string[] => {
  const parts = body
    .split(PARAGRAPH_SPLIT)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph.length > 0)
  return parts.length > 0 ? parts : [body.trim()]
}
