import { describe, expect, it } from 'vitest'
import { dayBlocksOf, ENTRY_FIRST_ORDER, READING_FIRST_ORDER } from './day-blocks'

const BASE = {
  hasMood: false,
  fromComposer: false,
  hasTitle: true,
  hasWords: true,
  canAddWords: false,
  hasKept: false,
  readingKind: 'reading',
} as const

describe('[dayBlocksOf]', () => {
  it.each(['off', 'none', 'support', 'waiting', 'offline'] as const)('Given %s, should omit replies, labels and threads', (readingKind) => {
    const blocks = dayBlocksOf({ ...BASE, readingKind, hasReplies: true, hasThread: true })
    expect(blocks.allowsExtras).toBe(false)
    expect(blocks.shows).toMatchObject({ replies: false, thread: false })
  })

  it.each([{ hasWords: false }, { support: true }])('Given %o, should omit extras', (overrides) => {
    const blocks = dayBlocksOf({ ...BASE, hasReplies: true, hasThread: true, ...overrides })
    expect(blocks.allowsExtras).toBe(false)
    expect(blocks.shows).toMatchObject({ replies: false, thread: false })
  })

  it('Given an ordinary reading with extras, should show only the sections with content', () => {
    expect(dayBlocksOf(BASE).shows).toMatchObject({ replies: false, thread: false })
    const blocks = dayBlocksOf({ ...BASE, hasReplies: true, hasThread: true })
    expect(blocks.allowsExtras).toBe(true)
    expect(blocks.shows).toMatchObject({ replies: true, thread: true })
  })
  it.each([
    [{ fromComposer: true }, 'saved'],
    [{}, 'title'],
    [{ hasTitle: false }, 'text'],
    [{ hasTitle: false, hasWords: false, canAddWords: true }, 'text'],
    [{ hasTitle: false, hasWords: false, hasMood: true }, 'text'],
    [{ hasTitle: false, hasWords: false, hasKept: true }, 'kept'],
    [{ hasTitle: false, hasWords: false, readingKind: 'off' }, 'off'],
    [{ hasTitle: false, hasWords: false, readingKind: 'waiting' }, 'slip'],
  ] as const)('Given %o, should let %s lead under the eyebrow', (overrides, block) => {
    expect(dayBlocksOf({ ...BASE, ...overrides }).leadsUnderEyebrow).toBe(block)
  })

  it('Given a mood alone and no way to add words, should still show the text group', () => {
    const { shows } = dayBlocksOf({ ...BASE, hasWords: false, hasMood: true })

    expect(shows).toMatchObject({ text: true, addWords: false })
  })

  it('Given a day with neither words, mood nor a way to add them, should show no text group', () => {
    expect(dayBlocksOf({ ...BASE, hasWords: false }).shows.text).toBe(false)
  })

  it('Given words already written, should offer no way to add them', () => {
    expect(dayBlocksOf({ ...BASE, canAddWords: true }).shows.addWords).toBe(false)
  })

  it('Given kept words waiting, should offer the plate rather than a way to add words', () => {
    const { shows } = dayBlocksOf({ ...BASE, hasWords: false, canAddWords: true, hasKept: true })

    expect(shows.addWords).toBe(false)
    expect(shows.kept).toBe(true)
  })

  it('Given no reading, should show neither the off line nor the slip', () => {
    const { shows } = dayBlocksOf({ ...BASE, readingKind: 'none' })

    expect(shows.off).toBe(false)
    expect(shows.slip).toBe(false)
  })

  it('Given a waiting reading over words, should reserve the title slot and lead from it under the eyebrow', () => {
    const blocks = dayBlocksOf({ ...BASE, hasTitle: false, readingKind: 'waiting' })
    expect(blocks.reservesTitle).toBe(true)
    expect(blocks.shows.title).toBe(true)
    expect(blocks.leadsUnderEyebrow).toBe('title')
  })

  it.each([
    { hasWords: false, readingKind: 'waiting' },
    { readingKind: 'offline' },
    { readingKind: 'off' },
    { readingKind: 'none' },
    { readingKind: 'support' },
    { readingKind: 'waiting', support: true },
  ] as const)('Given %o, should reserve no title slot', (overrides) => {
    const blocks = dayBlocksOf({ ...BASE, hasTitle: false, ...overrides })
    expect(blocks.reservesTitle).toBe(false)
    expect(blocks.shows.title).toBe(false)
  })
})

describe('[dayBlocksOf presentation]', () => {
  it('Given no presentation, should keep the shipped entry-first order', () => {
    const blocks = dayBlocksOf(BASE)
    expect(blocks.presentation).toBe('entry-first')
    expect(blocks.order).toBe(ENTRY_FIRST_ORDER)
    expect(ENTRY_FIRST_ORDER).toEqual(['saved', 'title', 'text', 'kept', 'off', 'slip', 'replies', 'thread'])
  })

  it.each(['reading', 'waiting', 'offline'] as const)('Given reading-first and a %s, should put the slip before the text', (readingKind) => {
    const blocks = dayBlocksOf({ ...BASE, readingKind, presentation: 'reading-first' })
    expect(blocks.presentation).toBe('reading-first')
    expect(blocks.order).toBe(READING_FIRST_ORDER)
    expect(READING_FIRST_ORDER).toEqual(['saved', 'title', 'slip', 'text', 'kept', 'off', 'replies', 'thread'])
  })

  it.each(['off', 'none', 'support'] as const)('Given reading-first and a %s, should fall back to entry-first', (readingKind) => {
    const blocks = dayBlocksOf({ ...BASE, readingKind, presentation: 'reading-first' })
    expect(blocks.presentation).toBe('entry-first')
    expect(blocks.order).toBe(ENTRY_FIRST_ORDER)
  })

  it('Given reading-first with the care state raised, should fall back to entry-first', () => {
    expect(dayBlocksOf({ ...BASE, presentation: 'reading-first', support: true }).presentation).toBe('entry-first')
  })

  it('Given reading-first and no title, should lead under the eyebrow with the slip', () => {
    expect(dayBlocksOf({ ...BASE, hasTitle: false, presentation: 'reading-first' }).leadsUnderEyebrow).toBe('slip')
    expect(dayBlocksOf({ ...BASE, hasTitle: false }).leadsUnderEyebrow).toBe('text')
  })
})
