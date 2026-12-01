import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { DESIGN_DOC_MARKERS, fillDesignDoc, readMarkerBlocks } from '../scripts/design-doc-tables'

const DESIGN_DOC = readFileSync(fileURLToPath(new URL('../DESIGN.md', import.meta.url).href), 'utf8')
const REGENERATE = 'cd packages/styleguide && bun run design-doc'

describe('[DESIGN.md token tables]', () => {
  const written = readMarkerBlocks(DESIGN_DOC)
  const regenerated = readMarkerBlocks(fillDesignDoc(DESIGN_DOC))

  it.each(DESIGN_DOC_MARKERS)(
    'Given the "%s" marker, should hold the table the styleguide generates today',
    (marker) => {
      expect(
        written[marker],
        `DESIGN.md table "${marker}" has drifted from @tides/styleguide. Run: ${REGENERATE}`,
      ).toBe(regenerated[marker])
    },
  )

  it('Given the whole file, should have no marker pair the generator does not know', () => {
    expect(Object.keys(written).sort()).toEqual([...DESIGN_DOC_MARKERS].sort())
  })
})
