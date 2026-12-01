const TITLE_LINE = /^#\s+(.+?)\s*$/
const THEMATIC_BREAK = /^(-{3,}|\*{3,}|_{3,})\s*$/

export type LegalFrontMatter = {
  title: string
  colophonMarkdown: string
  bodyMarkdown: string
}

const dropLeadingBreaks = (lines: string[]): string[] => {
  let start = 0
  while (start < lines.length) {
    const line = lines[start] ?? ''
    if (line.trim() === '' || THEMATIC_BREAK.test(line)) {
      start += 1
      continue
    }
    break
  }
  return lines.slice(start)
}

export const splitLegalFrontMatter = (markdown: string): LegalFrontMatter => {
  const lines = markdown.split('\n')
  const titleIndex = lines.findIndex((line) => TITLE_LINE.test(line))

  if (titleIndex === -1) {
    return { title: '', colophonMarkdown: '', bodyMarkdown: markdown }
  }

  const title = lines[titleIndex]?.match(TITLE_LINE)?.[1] ?? ''

  let cursor = titleIndex + 1
  while (cursor < lines.length && (lines[cursor] ?? '').trim() === '') cursor += 1

  const colophonStart = cursor
  while (cursor < lines.length) {
    const line = lines[cursor] ?? ''
    if (line.trim() === '' || THEMATIC_BREAK.test(line) || line.startsWith('#')) break
    cursor += 1
  }

  return {
    title,
    colophonMarkdown: lines.slice(colophonStart, cursor).join('\n').trim(),
    bodyMarkdown: dropLeadingBreaks(lines.slice(cursor)).join('\n'),
  }
}
