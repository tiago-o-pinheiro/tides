import { describe, expect, it, vi } from 'vitest'
import { RateLimitedError } from '../services/ai/errors'
import { reextractMemoryFacts, type ReextractDeps, type ReextractRow } from './reextract-memory-facts-runner'

const row = (overrides: Partial<ReextractRow> = {}): ReextractRow => ({
  id: 'fact-1',
  userId: 'user-1',
  moodEntryId: 'entry-1',
  capturedAt: new Date('2026-10-20T10:00:00Z'),
  keywords: ['party'],
  moodSignal: 'steady-and-quiet',
  themes: ['change', 'responsibility', 'self-expression'],
  openThread: null,
  lens: 'gestalt',
  userLanguage: 'pt-br',
  aiReflectionsEnabled: true,
  descriptor: 'radiante',
  intensity: 5,
  reflection: 'Aniversário no terraço, dançamos até as duas.',
  safetyFlag: false,
  ...overrides,
})

const RUN = { model: 'gpt-4.1-mini', maxSpendUsd: 10, since: new Date('2026-07-27T00:00:00Z') }

const CLEAN_BLOCK = {
  keywords: ['birthday party', 'dancing'],
  moodSignal: 'bright-and-carried',
  themes: ['pleasure', 'closeness'],
  openThread: null,
}

const deps = (
  rows: ReextractRow[],
  extract: ReextractDeps['extract'],
): ReextractDeps & { writeFact: ReturnType<typeof vi.fn>; recheck: ReturnType<typeof vi.fn> } => ({
  loadRows: async () => rows,
  recheck: vi.fn(async (current: ReextractRow) => ({
    aiReflectionsEnabled: current.aiReflectionsEnabled,
    safetyFlag: current.safetyFlag,
  })),
  extract,
  writeFact: vi.fn(async () => 1),
})

const extractReturning =
  (block: typeof CLEAN_BLOCK | null) =>
  vi.fn<ReextractDeps['extract']>(async (_input, onUsage) => {
    onUsage({ promptTokens: 1500, completionTokens: 50 })
    return block
  })

describe('[reextractMemoryFacts]', () => {
  it('Given a dry run, should select the rows, estimate the spend, call no model and write nothing', async () => {
    const extract = extractReturning(CLEAN_BLOCK)
    const run = deps([row(), row({ id: 'fact-2', moodEntryId: 'entry-2' })], extract)

    const summary = await reextractMemoryFacts(run, { ...RUN, apply: false, concurrency: 2 })

    expect(extract).not.toHaveBeenCalled()
    expect(run.writeFact).not.toHaveBeenCalled()
    expect(summary).toMatchObject({ rows: 2, wouldExtract: 2, extracted: 0, promptTokens: 0, spentUsd: 0 })
    expect(summary.dryRunEstimateUsd).toBeGreaterThan(0)
    expect(summary.dryRunEstimateUsd).toBeLessThan(0.01)
  })

  it('Given a dry run, should leave out the rows of users who turned AI reflections off', async () => {
    const run = deps([row(), row({ id: 'fact-2', aiReflectionsEnabled: false })], extractReturning(CLEAN_BLOCK))

    const summary = await reextractMemoryFacts(run, { ...RUN, apply: false, concurrency: 1 })

    expect(summary).toMatchObject({ wouldExtract: 1, skippedAiReflectionsOff: 1 })
  })

  it('Given --apply, should update each changed row in place with the four fields only', async () => {
    const run = deps([row()], extractReturning(CLEAN_BLOCK))

    await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })

    expect(run.writeFact).toHaveBeenCalledWith('fact-1', CLEAN_BLOCK, 'entry-1')
  })

  it('Given the extractor in their language, should pass the stored entry and the user language', async () => {
    const extract = extractReturning(CLEAN_BLOCK)

    await reextractMemoryFacts(deps([row({ userLanguage: 'ca' })], extract), { ...RUN, apply: true, concurrency: 1 })

    expect(extract).toHaveBeenCalledWith(
      { descriptor: 'radiante', intensity: 5, reflection: 'Aniversário no terraço, dançamos até as duas.', writtenIn: null },
      expect.any(Function),
    )
  })

  it('Given a re-extraction identical to the stored row, should leave it alone', async () => {
    const stored = row({ keywords: ['dancing', 'birthday party'], moodSignal: 'bright-and-carried', themes: ['closeness', 'pleasure'] })
    const run = deps([stored], extractReturning(CLEAN_BLOCK))

    const summary = await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })

    expect(summary.unchanged).toBe(1)
    expect(run.writeFact).not.toHaveBeenCalled()
  })

  it('Given a user who has turned AI reflections off, should not send the entry anywhere and keep the row', async () => {
    const extract = extractReturning(CLEAN_BLOCK)
    const run = deps([row({ aiReflectionsEnabled: false })], extract)

    const summary = await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })

    expect(extract).not.toHaveBeenCalled()
    expect(run.writeFact).not.toHaveBeenCalled()
    expect(summary.skippedAiReflectionsOff).toBe(1)
  })

  it('Given a safety-flagged entry, should not send it anywhere and keep the row', async () => {
    const extract = extractReturning(CLEAN_BLOCK)
    const run = deps([row({ safetyFlag: true })], extract)

    const summary = await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })

    expect(extract).not.toHaveBeenCalled()
    expect(summary.skippedSafetyFlag).toBe(1)
  })

  it('Given an extraction that fails or returns nothing, should keep the stored row rather than empty it', async () => {
    const throwing = vi.fn<ReextractDeps['extract']>(async () => {
      throw new Error('429')
    })
    const run = deps([row(), row({ id: 'fact-2' })], throwing)

    const summary = await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })

    expect(summary.failed).toBe(2)
    expect(run.writeFact).not.toHaveBeenCalled()
  })

  it('Given the collapsed theme triple on every row, should report the distinct theme sets before and after', async () => {
    const rows = [row(), row({ id: 'fact-2' }), row({ id: 'fact-3' })]
    let call = 0
    const varied = vi.fn<ReextractDeps['extract']>(async () => {
      call += 1
      return { ...CLEAN_BLOCK, themes: call === 1 ? ['pleasure'] : call === 2 ? ['money'] : ['endings'] }
    })

    const summary = await reextractMemoryFacts(deps(rows, varied), { ...RUN, apply: true, concurrency: 1 })

    expect(summary.distinctThemeSetsBefore).toBe(1)
    expect(summary.distinctThemeSetsAfter).toBe(3)
  })

  it('Given AI reflections were turned off after the rows were loaded, should re-check just before extracting and send nothing', async () => {
    const extract = extractReturning(CLEAN_BLOCK)
    const run = deps([row()], extract)
    run.recheck.mockResolvedValue({ aiReflectionsEnabled: false, safetyFlag: false })

    const summary = await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })

    expect(extract).not.toHaveBeenCalled()
    expect(run.writeFact).not.toHaveBeenCalled()
    expect(summary.skippedAiReflectionsOff).toBe(1)
  })

  it('Given the entry was safety-flagged after the rows were loaded, should send nothing', async () => {
    const extract = extractReturning(CLEAN_BLOCK)
    const run = deps([row()], extract)
    run.recheck.mockResolvedValue({ aiReflectionsEnabled: true, safetyFlag: true })

    const summary = await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })

    expect(extract).not.toHaveBeenCalled()
    expect(summary.skippedSafetyFlag).toBe(1)
  })

  it('Given the entry was deleted after the rows were loaded, should count it as gone and send nothing', async () => {
    const extract = extractReturning(CLEAN_BLOCK)
    const run = deps([row()], extract)
    run.recheck.mockResolvedValue(null)

    const summary = await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })

    expect(extract).not.toHaveBeenCalled()
    expect(summary.vanished).toBe(1)
  })

  it('Given a fact row deleted between extraction and write, should count the zero-row write and carry on', async () => {
    const run = deps([row(), row({ id: 'fact-2', moodEntryId: 'entry-2' })], extractReturning(CLEAN_BLOCK))
    run.writeFact.mockResolvedValueOnce(0).mockResolvedValueOnce(1)

    const summary = await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })

    expect(run.writeFact).toHaveBeenCalledTimes(2)
    expect(summary.vanished).toBe(1)
    expect(summary.written).toBe(1)
  })

  it('Given a rate limit, should stop extracting, write nothing, and report the run as aborted', async () => {
    let calls = 0
    const extract = vi.fn<ReextractDeps['extract']>(async () => {
      calls += 1
      if (calls === 2) throw new RateLimitedError()
      return CLEAN_BLOCK
    })
    const rows = [row(), row({ id: 'fact-2' }), row({ id: 'fact-3' }), row({ id: 'fact-4' })]
    const run = deps(rows, extract)

    const summary = await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })

    expect(extract).toHaveBeenCalledTimes(2)
    expect(summary.abortedOnRateLimit).toBe(true)
    expect(summary.notReached).toBe(3)
    expect(run.writeFact).not.toHaveBeenCalled()
  })
})

describe('[reextractMemoryFacts with entry labels]', () => {
  const LABELLED_BLOCK = { ...CLEAN_BLOCK, themeWords: { pleasure: 'dançamos' }, people: [], places: [] }

  const labelled = (rows: ReextractRow[], removed: string[]) => {
    const extract = extractReturning(LABELLED_BLOCK)
    const run = { ...deps(rows, extract), extract }
    run.entryLabelsFor = vi.fn(async () => ({ knownNames: ['Marta'] }))
    run.previewThemesWithoutRemoved = vi.fn(async (_id: string, themes: readonly string[]) =>
      themes.filter((theme) => !removed.includes(theme)),
    )
    run.recordLabels = vi.fn(async () => undefined)
    return run
  }

  it('Given labels reach the user, should send the known names with the extraction', async () => {
    const run = labelled([row()], [])
    await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })
    expect(run.extract).toHaveBeenCalledWith(
      expect.objectContaining({ entryLabels: { knownNames: ['Marta'] } }),
      expect.any(Function),
    )
  })

  it('Given a tombstoned theme, should hand the writer the unfiltered themes and still record the labels', async () => {
    const run = labelled([row()], ['pleasure'])
    await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })
    expect(run.writeFact).toHaveBeenCalledWith('fact-1', expect.objectContaining({ themes: ['pleasure', 'closeness'] }), 'entry-1')
    expect(run.recordLabels).toHaveBeenCalledWith(expect.objectContaining({ id: 'fact-1' }), LABELLED_BLOCK)
  })

  it('Given labels do not reach the user, should still hand the writer the unfiltered themes', async () => {
    const run = labelled([row()], ['pleasure'])
    run.entryLabelsFor = vi.fn(async () => null)
    await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })
    expect(run.writeFact).toHaveBeenCalledWith('fact-1', expect.objectContaining({ themes: ['pleasure', 'closeness'] }), 'entry-1')
  })

  it('Given a removal undone between the preview and the write, should hand the writer the restored theme', async () => {
    const removed = ['pleasure']
    const run = labelled([row()], [])
    run.previewThemesWithoutRemoved = vi.fn(async (_id: string, themes: readonly string[]) => {
      const visible = themes.filter((theme) => !removed.includes(theme))
      removed.length = 0
      return visible
    })
    await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })
    expect(run.writeFact).toHaveBeenCalledWith('fact-1', expect.objectContaining({ themes: ['pleasure', 'closeness'] }), 'entry-1')
  })

  it('Given a dry run, should look up no names, call no model and record no labels', async () => {
    const run = labelled([row()], [])
    await reextractMemoryFacts(run, { ...RUN, apply: false, concurrency: 1 })
    expect(run.extract).not.toHaveBeenCalled()
    expect(run.entryLabelsFor).not.toHaveBeenCalled()
    expect(run.recordLabels).not.toHaveBeenCalled()
  })

  it('Given a row with no words, should not select it, ask for labels or extract', async () => {
    const run = labelled([row({ reflection: '  ' })], [])
    const summary = await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })
    expect(summary).toMatchObject({ rows: 0, outsideSelection: 1 })
    expect(run.extract).not.toHaveBeenCalled()
    expect(run.entryLabelsFor).not.toHaveBeenCalled()
    expect(run.recordLabels).not.toHaveBeenCalled()
  })

  it('Given labels do not reach the user, should extract v1 and record nothing', async () => {
    const run = labelled([row()], [])
    run.entryLabelsFor = vi.fn(async () => null)
    await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1 })
    expect(run.extract.mock.calls[0]?.[0]).not.toHaveProperty('entryLabels')
    expect(run.recordLabels).not.toHaveBeenCalled()
  })
})

describe('[reextractMemoryFacts safeguards]', () => {
  it('Given a window, should leave out entries captured before it and never send them', async () => {
    const extract = extractReturning(CLEAN_BLOCK)
    const rows = [
      row({ id: 'recent', moodEntryId: 'entry-recent', capturedAt: new Date('2026-10-20T10:00:00Z') }),
      row({ id: 'edge', moodEntryId: 'entry-edge', capturedAt: new Date('2026-07-27T00:00:00Z') }),
      row({ id: 'old', moodEntryId: 'entry-old', capturedAt: new Date('2026-07-26T23:59:59Z') }),
    ]

    const summary = await reextractMemoryFacts(deps(rows, extract), { ...RUN, apply: true, concurrency: 1 })

    expect(summary).toMatchObject({ rows: 2, outsideSelection: 1, extracted: 2 })
    expect(extract).toHaveBeenCalledTimes(2)
  })

  it('Given a spend cap, should stop before a call would cross it, write what was extracted and report the spend', async () => {
    const extract = vi.fn<ReextractDeps['extract']>(async (_input, onUsage) => {
      onUsage({ promptTokens: 1_000_000, completionTokens: 0 })
      return CLEAN_BLOCK
    })
    const rows = [row(), row({ id: 'fact-2', moodEntryId: 'entry-2' }), row({ id: 'fact-3', moodEntryId: 'entry-3' })]
    const run = deps(rows, extract)

    const summary = await reextractMemoryFacts(run, { ...RUN, apply: true, concurrency: 1, maxSpendUsd: 0.4 })

    expect(extract).toHaveBeenCalledTimes(1)
    expect(summary).toMatchObject({ stoppedOnSpendCap: true, extracted: 1, notReached: 2, written: 1 })
    expect(summary.spentUsd).toBeCloseTo(0.4)
    expect(summary.spentUsd).toBeLessThanOrEqual(0.4)
  })

  it('Given in-flight calls, should count their reserved cost so concurrency cannot cross the cap', async () => {
    const extract = extractReturning(CLEAN_BLOCK)
    const rows = Array.from({ length: 6 }, (_, index) => row({ id: `fact-${index}`, moodEntryId: `entry-${index}` }))

    const summary = await reextractMemoryFacts(deps(rows, extract), { ...RUN, apply: true, concurrency: 6, maxSpendUsd: 0.0005 })

    expect(summary.stoppedOnSpendCap).toBe(true)
    expect(extract.mock.calls.length).toBeLessThan(6)
  })

  it('Given a model with no price on file, should refuse to run rather than run uncapped', async () => {
    const extract = extractReturning(CLEAN_BLOCK)

    await expect(
      reextractMemoryFacts(deps([row()], extract), { ...RUN, apply: true, concurrency: 1, model: 'unpriced-model' }),
    ).rejects.toThrow('spend cap cannot be enforced')
    expect(extract).not.toHaveBeenCalled()
  })

  it('Given a dry run with a tiny cap, should still call no model and stop on nothing', async () => {
    const extract = extractReturning(CLEAN_BLOCK)

    const summary = await reextractMemoryFacts(deps([row()], extract), { ...RUN, apply: false, concurrency: 1, maxSpendUsd: 0.000001 })

    expect(extract).not.toHaveBeenCalled()
    expect(summary).toMatchObject({ stoppedOnSpendCap: false, wouldExtract: 1 })
  })
})
