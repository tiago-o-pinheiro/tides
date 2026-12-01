import type { DayReadingState } from './day-reading-state'

export type DayPresentation = 'reading-first' | 'entry-first'

export type DayBlock = 'saved' | 'title' | 'text' | 'addWords' | 'kept' | 'off' | 'slip' | 'replies' | 'thread'

type DayBlocksArgs = {
  hasMood: boolean
  fromComposer: boolean
  hasTitle: boolean
  hasWords: boolean
  canAddWords: boolean
  hasKept: boolean
  readingKind: DayReadingState['kind']
  hasReplies?: boolean
  hasThread?: boolean
  support?: boolean
  presentation?: DayPresentation
}

type DayBlocks = {
  shows: Readonly<Record<DayBlock, boolean>>
  leadsUnderEyebrow: DayBlock | null
  reservesTitle: boolean
  allowsExtras: boolean
  presentation: DayPresentation
  order: readonly DayBlock[]
}

export const ENTRY_FIRST_ORDER: readonly DayBlock[] = ['saved', 'title', 'text', 'kept', 'off', 'slip', 'replies', 'thread']

export const READING_FIRST_ORDER: readonly DayBlock[] = ['saved', 'title', 'slip', 'text', 'kept', 'off', 'replies', 'thread']

const READING_FIRST_KINDS: readonly DayReadingState['kind'][] = ['reading', 'waiting', 'offline']

export const dayBlocksOf = ({
  hasMood,
  fromComposer,
  hasTitle,
  hasWords,
  canAddWords,
  hasKept,
  readingKind,
  hasReplies = false,
  hasThread = false,
  support = false,
  presentation: requested = 'entry-first',
}: DayBlocksArgs): DayBlocks => {
  const reservesTitle = readingKind === 'waiting' && hasWords && !support
  const allowsExtras = hasWords && readingKind === 'reading' && !support
  const addWords = !hasWords && canAddWords && !hasKept
  const shows: Record<DayBlock, boolean> = {
    saved: fromComposer,
    title: hasTitle || reservesTitle,
    text: hasWords || hasMood || addWords,
    addWords,
    kept: hasKept,
    off: readingKind === 'off',
    slip: readingKind !== 'off' && readingKind !== 'none',
    replies: allowsExtras && hasReplies,
    thread: allowsExtras && hasThread,
  }
  const presentation: DayPresentation =
    requested === 'reading-first' && !support && READING_FIRST_KINDS.includes(readingKind) ? 'reading-first' : 'entry-first'
  const order = presentation === 'reading-first' ? READING_FIRST_ORDER : ENTRY_FIRST_ORDER
  const leadsUnderEyebrow = order.find((block) => shows[block]) ?? null
  return { shows, leadsUnderEyebrow, allowsExtras, reservesTitle, presentation, order }
}
