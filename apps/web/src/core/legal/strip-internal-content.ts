const INTERNAL_SECTION_HEADING = /^#{1,6}\s+Open questions\b/i
const WORKING_DRAFT_BLOCKQUOTE_OPENER = /^>\s*\*\*\s*working draft\b/i
const BLOCKQUOTE_LINE = /^>/
const THEMATIC_BREAK = /^(-{3,}|\*{3,}|_{3,})\s*$/

const truncateAtInternalSection = (lines: string[]): string[] => {
  const headingIndex = lines.findIndex((line) => INTERNAL_SECTION_HEADING.test(line))
  return headingIndex === -1 ? lines : lines.slice(0, headingIndex)
}

const removeWorkingDraftBlockquotes = (lines: string[]): string[] => {
  const kept: string[] = []

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? ''

    if (!WORKING_DRAFT_BLOCKQUOTE_OPENER.test(line)) {
      kept.push(line)
      continue
    }

    while (index < lines.length && BLOCKQUOTE_LINE.test(lines[index] ?? '')) index += 1
    index -= 1
  }

  return kept
}

const collapseOrphanedSeparators = (lines: string[]): string[] => {
  const kept: string[] = []
  let lastMeaningfulLine: string | null = null

  for (const line of lines) {
    if (!THEMATIC_BREAK.test(line)) {
      kept.push(line)
      if (line.trim() !== '') lastMeaningfulLine = line
      continue
    }

    if (lastMeaningfulLine === null || THEMATIC_BREAK.test(lastMeaningfulLine)) continue

    kept.push(line)
    lastMeaningfulLine = line
  }

  while (kept.length > 0) {
    const last = kept[kept.length - 1] ?? ''
    if (last.trim() !== '' && !THEMATIC_BREAK.test(last)) break
    kept.pop()
  }

  return kept
}

export const stripInternalContent = (markdown: string): string =>
  `${collapseOrphanedSeparators(
    removeWorkingDraftBlockquotes(truncateAtInternalSection(markdown.split('\n'))),
  ).join('\n')}\n`
