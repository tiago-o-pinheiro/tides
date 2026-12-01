/**
 * Today never scrolls (CLAUDE.md golden rule). This reads the source of every piece the
 * Today screen composes and fails if any of them reaches for a scroll container. The
 * reflection modal is a popup over Today, governed by the popup rule, and is not part
 * of the screen's own composition.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'

const SRC = join(__dirname, '..', '..', '..')

const TODAY_COMPOSITION = [
  'modules/tides/views/Today.view.tsx',
  'modules/tides/views/Today.view.styles.ts',
  'modules/tides/components/day-line',
  'modules/tides/components/today-held-view',
  'modules/tides/components/support-offer',
  'modules/tides/components/avatar-button',
  'common/components/moon-dial',
  'common/components/mood-orb',
  'common/components/star-dust',
  'common/components/arrival-block',
  'common/components/wait-line',
] as const

const SCROLL_CONTAINER = /\b(ScrollView|FlatList|SectionList|VirtualizedList|FlashList)\b/

const isSource = (path: string): boolean =>
  /\.(ts|tsx)$/.test(path) && !/\.spec\.(ts|tsx)$/.test(path)

const sourcesUnder = (path: string): string[] => {
  const absolute = join(SRC, path)
  if (!statSync(absolute).isDirectory()) return [absolute]
  return readdirSync(absolute).flatMap((entry) => sourcesUnder(join(path, entry)))
}

const scrollingFiles = (paths: readonly string[]): string[] =>
  paths
    .flatMap(sourcesUnder)
    .filter(isSource)
    .filter((file) => SCROLL_CONTAINER.test(readFileSync(file, 'utf8')))
    .map((file) => relative(SRC, file))

describe('[Today] never scrolls', () => {
  it('Given every piece Today composes, should find no scroll container in any of them', () => {
    expect(scrollingFiles(TODAY_COMPOSITION)).toEqual([])
  })

  it('Given a screen that does scroll, should be caught by the same check', () => {
    expect(scrollingFiles(['modules/tides/views/Journey.view.tsx'])).toEqual([
      'modules/tides/views/Journey.view.tsx',
    ])
  })

  it('Given the composition list, should still point at files that exist', () => {
    const sourceCount = TODAY_COMPOSITION.flatMap(sourcesUnder).filter(isSource).length

    expect(sourceCount).toBeGreaterThan(TODAY_COMPOSITION.length)
  })
})
