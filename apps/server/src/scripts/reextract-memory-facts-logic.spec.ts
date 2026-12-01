import { describe, expect, it } from 'vitest'
import {
  activeSince,
  activeUserIds,
  emptySummary,
  estimatedCostUsd,
  fieldChanges,
  formatSummary,
  freshRunId,
  isSelected,
  parseReextractArgs,
  readStoredFact,
  skipReasonFor,
  windowStart,
  type FactFields,
} from './reextract-memory-facts-logic'

const FACT: FactFields = {
  keywords: ['job offer', 'leeds studio'],
  moodSignal: 'restless-and-reaching',
  themes: ['work', 'change'],
  openThread: { label: 'telling Sam', feeling: 'restless' },
}

const NOW = new Date('2026-10-27T12:00:00Z')

describe('[parseReextractArgs]', () => {
  it('Given no flags, should be a dry run over 90 days with a $10 cap and a run id of its own', () => {
    expect(parseReextractArgs([], NOW)).toEqual({
      apply: false,
      force: false,
      concurrency: 3,
      windowDays: 90,
      maxSpendUsd: 10,
      runId: 'reextract-memory-facts-2026-10-27T12:00:00.000Z',
    })
  })

  it('Given --apply and --force, should write and ignore the completed marker', () => {
    expect(parseReextractArgs(['--apply', '--force'], NOW)).toMatchObject({ apply: true, force: true })
  })

  it('Given --days, --max-spend and --run-id, should use them', () => {
    expect(parseReextractArgs(['--days=30', '--max-spend=2.5', '--run-id=pilot'], NOW)).toMatchObject({
      windowDays: 30,
      maxSpendUsd: 2.5,
      runId: 'pilot',
    })
  })

  it.each([['--days=0'], ['--days=soon'], ['--days=-4']])('Given %s, should fall back to 90 days', (flag) => {
    expect(parseReextractArgs([flag], NOW).windowDays).toBe(90)
  })

  it.each([['--max-spend=0'], ['--max-spend=lots']])('Given %s, should fall back to the $10 cap', (flag) => {
    expect(parseReextractArgs([flag], NOW).maxSpendUsd).toBe(10)
  })

  it('Given two runs at different moments, should give each its own run id so the first marker never blocks the second', () => {
    expect(freshRunId(NOW)).not.toBe(freshRunId(new Date('2026-10-27T12:00:01Z')))
  })

  it.each([
    ['--concurrency=5', 5],
    ['--concurrency=50', 6],
    ['--concurrency=0', 1],
    ['--concurrency=many', 3],
  ])('Given %s, should cap concurrency at %i', (flag, expected) => {
    expect(parseReextractArgs([flag], NOW).concurrency).toBe(expected)
  })
})

describe('[isSelected]', () => {
  const since = windowStart(NOW, 90)

  it('Given an entry inside the window with words, should select it', () => {
    expect(isSelected({ capturedAt: new Date('2026-09-01T00:00:00Z'), reflection: 'Una frase.' }, since)).toBe(true)
  })

  it('Given an entry older than the window, should not select it', () => {
    expect(isSelected({ capturedAt: new Date('2026-07-01T00:00:00Z'), reflection: 'Una frase.' }, since)).toBe(false)
  })

  it('Given an entry with only whitespace, should not select it', () => {
    expect(isSelected({ capturedAt: new Date('2026-10-01T00:00:00Z'), reflection: '  \n' }, since)).toBe(false)
  })
})

describe('[readStoredFact]', () => {
  it('Given JSON columns of the wrong shape, should degrade to empty values rather than throw', () => {
    expect(readStoredFact({ keywords: 'nope', moodSignal: null, themes: null, openThread: { label: 'x' } })).toEqual({
      keywords: [],
      moodSignal: null,
      themes: [],
      openThread: null,
    })
  })
})

describe('[fieldChanges]', () => {
  it('Given the same values in a different order, should report no change', () => {
    const reordered = { ...FACT, keywords: ['leeds studio', 'job offer'], themes: ['change', 'work'] }

    expect(fieldChanges(FACT, reordered)).toEqual({ keywords: false, moodSignal: false, themes: false, openThread: false })
  })

  it('Given each field changed, should report each one on its own', () => {
    expect(fieldChanges(FACT, { ...FACT, themes: ['work'] })).toEqual({
      keywords: false,
      moodSignal: false,
      themes: true,
      openThread: false,
    })
    expect(fieldChanges(FACT, { ...FACT, openThread: null }).openThread).toBe(true)
    expect(fieldChanges({ ...FACT, openThread: null }, FACT).openThread).toBe(true)
    expect(fieldChanges(FACT, { ...FACT, moodSignal: 'steady-and-quiet' }).moodSignal).toBe(true)
  })
})

describe('[skipReasonFor]', () => {
  it('Given AI reflections are off now, should skip whatever else is true', () => {
    expect(skipReasonFor({ aiReflectionsEnabled: false, safetyFlag: true })).toBe('ai-reflections-off')
  })

  it('Given a safety-flagged entry, should skip it', () => {
    expect(skipReasonFor({ aiReflectionsEnabled: true, safetyFlag: true })).toBe('safety-flag')
  })

  it('Given consent and no flag, should not skip', () => {
    expect(skipReasonFor({ aiReflectionsEnabled: true, safetyFlag: false })).toBeNull()
  })
})

describe('[estimatedCostUsd]', () => {
  it('Given gpt-4.1-mini tokens, should price them', () => {
    expect(estimatedCostUsd('gpt-4.1-mini', 1_000_000, 1_000_000)).toBeCloseTo(2.0)
  })

  it('Given an unknown model, should not guess a price', () => {
    expect(estimatedCostUsd('some-model', 10, 10)).toBeNull()
  })
})

describe('[formatSummary]', () => {
  it('Given a dry run, should say no model call was made and print the estimate against the cap', () => {
    const summary = { ...emptySummary(), rows: 3, outsideSelection: 4, wouldExtract: 3, dryRunEstimateUsd: 0.0031 }

    const dry = formatSummary(summary, 'gpt-4.1-mini', false, 10).join('\n')

    expect(dry).toContain('dry run')
    expect(dry).toContain('Selected: 3 entries (4 more outside the window or without words)')
    expect(dry).toContain('Would extract: 3 entries, no model call made')
    expect(dry).toContain('Estimated spend of --apply: about $0.0031 (3 extraction calls), cap $10.00')
  })

  it('Given an applied run, should print the total spent against the cap and what was written', () => {
    const summary = { ...emptySummary(), rows: 3, extracted: 3, writes: 2, written: 2, promptTokens: 4500, completionTokens: 150, spentUsd: 0.002 }

    const applied = formatSummary(summary, 'gpt-4.1-mini', true, 10).join('\n')

    expect(applied).toContain('APPLY')
    expect(applied).toContain('written: 2 of 2')
    expect(applied).toContain('Spent: $0.0020 of a $10.00 cap')
    expect(applied).not.toContain('Estimated spend of --apply')
  })

  it('Given a run stopped on the cap, should say how many entries were not reached and that it is not complete', () => {
    const summary = { ...emptySummary(), stoppedOnSpendCap: true, notReached: 7 }

    expect(formatSummary(summary, 'gpt-4.1-mini', true, 10).join('\n')).toContain('STOPPED at the $10.00 spend cap: 7 entries not reached')
  })

  it('Given an aborted run, should say nothing was written and the run is not complete', () => {
    const summary = { ...emptySummary(), abortedOnRateLimit: true, notReached: 5 }

    expect(formatSummary(summary, 'gpt-4.1-mini', true, 10).join('\n')).toContain('ABORTED on a rate limit: 5 rows not reached')
  })
})

describe('[activeUserIds]', () => {
  const day = 86_400_000
  const entry = (userId: string, daysAgo: number, reflection = 'a few words') => ({
    userId,
    capturedAt: new Date(NOW.getTime() - daysAgo * day),
    reflection,
  })

  it('Given a user with an entry 4 days ago, should include them', () => {
    expect(activeUserIds([entry('near', 4)], NOW).has('near')).toBe(true)
  })

  it('Given a user whose last entry is 6 days old, should exclude them', () => {
    expect(activeUserIds([entry('far', 6)], NOW).has('far')).toBe(false)
  })

  it('Given a user with an old entry and a recent one, should include them once', () => {
    expect(activeUserIds([entry('both', 30), entry('both', 1)], NOW)).toEqual(new Set(['both']))
  })

  it('Given a whitespace row and a real row for one user, should include them whatever the row order', () => {
    const whitespace = entry('both-rows', 1, '   ')
    const real = entry('both-rows', 2)

    expect(activeUserIds([whitespace, real], NOW)).toEqual(new Set(['both-rows']))
    expect(activeUserIds([real, whitespace], NOW)).toEqual(new Set(['both-rows']))
  })

  it('Given a recent entry with no words, should not count it as written', () => {
    expect(activeUserIds([entry('mood-only', 1, '   ')], NOW).size).toBe(0)
  })

  it('Given an included user, should keep the 90-day entry window unchanged', () => {
    expect(activeSince(NOW).getTime()).toBe(NOW.getTime() - 5 * day)
    expect(windowStart(NOW, 90).getTime()).toBe(NOW.getTime() - 90 * day)
  })
})
