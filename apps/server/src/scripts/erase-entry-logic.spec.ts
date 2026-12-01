import { describe, expect, it } from 'vitest'
import {
  EraseEntryArgsError,
  EraseEntryRefusedError,
  eraseEntryInStore,
  formatEraseReport,
  parseEraseEntryArgs,
  type EchoRow,
  type EchoScrub,
  type EraseStore,
} from './erase-entry-logic'

type World = {
  entries: Map<string, string>
  mentions: { labelId: string; entryId: string }[]
  labels: Set<string>
  readings: Map<string, EchoRow & { body: string }>
  resumed: Map<string, string | null>
  evidence: string[]
  locks: string[]
}

const QUOTE = 'No le dije nada a mi hermana.'

const readingJson = (echoEntryId: string | null) => ({
  version: 1,
  paragraphs: ['Hoy hablaste de tu hermana.'],
  echo:
    echoEntryId === null
      ? null
      : { text: QUOTE, moodEntryId: echoEntryId, localDayKey: '2026-10-01', lead: 'Hace unos días escribiste', after: 1 },
  question: null,
  care: false,
})

const world = (): World => ({
  entries: new Map([
    ['entry-a', 'user-1'],
    ['entry-b', 'user-1'],
    ['entry-x', 'user-2'],
  ]),
  mentions: [
    { labelId: 'label-only-a', entryId: 'entry-a' },
    { labelId: 'label-shared', entryId: 'entry-a' },
    { labelId: 'label-shared', entryId: 'entry-b' },
  ],
  labels: new Set(['label-only-a', 'label-shared', 'label-never-mentioned']),
  readings: new Map([
    ['reading-quoting-a', { id: 'reading-quoting-a', locale: 'es', readingJson: readingJson('entry-a'), body: 'old body' }],
  ]),
  resumed: new Map([['entry-b', 'entry-a']]),
  evidence: ['event:entry-a', 'event:entry-b'],
  locks: [],
})

const storeOver = (w: World): EraseStore => ({
  readOwner: async (entryId, lock) => {
    if (lock) w.locks.push(entryId)
    return w.entries.get(entryId) ?? null
  },
  countDependents: async (entryId) => ({
    entryReplies: 1,
    threadChoices: 1,
    labelMentions: w.mentions.filter((m) => m.entryId === entryId).length,
    memoryFacts: 1,
    insightItems: 1,
    weatherSnapshots: 0,
  }),
  countOrphanLabels: async (_user, entryId) =>
    [...w.labels].filter((id) => !w.mentions.some((m) => m.labelId === id && m.entryId !== entryId)).length,
  echoRows: async (_user, entryId) =>
    [...w.readings.values()].filter((r) => (r.readingJson as { echo: { moodEntryId: string } | null }).echo?.moodEntryId === entryId),
  countResumedLinks: async (_user, entryId) => [...w.resumed.values()].filter((v) => v === entryId).length,
  countAwarenessEvidence: async (_user, entryId) => w.evidence.filter((id) => id === `event:${entryId}`).length,
  updateReading: async (scrub: EchoScrub) => {
    const row = w.readings.get(scrub.id)
    if (row) w.readings.set(scrub.id, { ...row, readingJson: scrub.readingJson, body: scrub.body })
  },
  clearResumedLinks: async (_user, entryId) => {
    for (const [key, value] of w.resumed) if (value === entryId) w.resumed.set(key, null)
  },
  deleteAwarenessEvidence: async (_user, entryId) => {
    w.evidence = w.evidence.filter((id) => id !== `event:${entryId}`)
  },
  deleteEntry: async (entryId) => {
    w.entries.delete(entryId)
    w.mentions = w.mentions.filter((m) => m.entryId !== entryId)
  },
  deleteOrphanLabels: async () => {
    w.labels = new Set([...w.labels].filter((id) => w.mentions.some((m) => m.labelId === id)))
  },
})

const OPTIONS = { entryId: 'entry-a', userId: 'user-1', apply: true }

describe('[parseEraseEntryArgs]', () => {
  it('Given both ids and no --apply, should be a dry run', () => {
    expect(parseEraseEntryArgs(['--entry=e1', '--user=u1'])).toEqual({ entryId: 'e1', userId: 'u1', apply: false })
  })

  it('Given --apply, should act', () => {
    expect(parseEraseEntryArgs(['--entry=e1', '--user=u1', '--apply']).apply).toBe(true)
  })

  it('Given a missing id, should refuse to run', () => {
    expect(() => parseEraseEntryArgs(['--entry=e1'])).toThrow(EraseEntryArgsError)
    expect(() => parseEraseEntryArgs(['--user=u1', '--entry='])).toThrow(EraseEntryArgsError)
  })
})

describe('[eraseEntryInStore]', () => {
  it('Given a label mentioned only by the entry and one mentioned elsewhere, should drop the first and keep the second', async () => {
    const w = world()

    await eraseEntryInStore(storeOver(w), OPTIONS)

    expect(w.labels.has('label-only-a')).toBe(false)
    expect(w.labels.has('label-shared')).toBe(true)
    expect(w.labels.has('label-never-mentioned')).toBe(false)
    expect(w.entries.has('entry-a')).toBe(false)
  })

  it('Given another reading that quotes the entry, should drop the echo and its quoted sentence from the body', async () => {
    const w = world()

    await eraseEntryInStore(storeOver(w), OPTIONS)

    const scrubbed = w.readings.get('reading-quoting-a')!
    expect((scrubbed.readingJson as { echo: unknown }).echo).toBeNull()
    expect(scrubbed.body).not.toContain(QUOTE)
    expect(scrubbed.body).toContain('Hoy hablaste de tu hermana.')
  })

  it('Given a reading that quotes a different entry, should leave it alone', async () => {
    const w = world()
    w.readings.set('reading-quoting-b', { id: 'reading-quoting-b', locale: 'es', readingJson: readingJson('entry-b'), body: 'kept' })

    await eraseEntryInStore(storeOver(w), OPTIONS)

    expect(w.readings.get('reading-quoting-b')!.body).toBe('kept')
  })

  it('Given a resumed-thread link and awareness evidence naming the entry, should clear both and keep the others', async () => {
    const w = world()

    await eraseEntryInStore(storeOver(w), OPTIONS)

    expect(w.resumed.get('entry-b')).toBeNull()
    expect(w.evidence).toEqual(['event:entry-b'])
  })

  it('Given an apply run, should take the entry lock before anything else', async () => {
    const w = world()

    await eraseEntryInStore(storeOver(w), OPTIONS)

    expect(w.locks).toEqual(['entry-a'])
  })

  it('Given an entry that belongs to another user, should refuse and change nothing', async () => {
    const w = world()
    const before = JSON.stringify([...w.entries, w.mentions, [...w.labels], [...w.readings], [...w.resumed], w.evidence])

    await expect(eraseEntryInStore(storeOver(w), { ...OPTIONS, entryId: 'entry-x' })).rejects.toThrow(EraseEntryRefusedError)

    expect(JSON.stringify([...w.entries, w.mentions, [...w.labels], [...w.readings], [...w.resumed], w.evidence])).toBe(before)
  })

  it('Given an entry that does not exist, should refuse the same way', async () => {
    await expect(eraseEntryInStore(storeOver(world()), { ...OPTIONS, entryId: 'nope' })).rejects.toThrow(EraseEntryRefusedError)
  })

  it('Given a dry run, should report the counts, take no lock and change nothing', async () => {
    const w = world()
    const before = JSON.stringify([...w.entries, w.mentions, [...w.labels], [...w.readings], [...w.resumed], w.evidence])

    const outcome = await eraseEntryInStore(storeOver(w), { ...OPTIONS, apply: false })

    expect(outcome.applied).toBe(false)
    expect(outcome.counts).toMatchObject({
      entry: 1,
      labelMentions: 2,
      orphanLabels: 2,
      echoesScrubbed: 1,
      resumedLinksCleared: 1,
      awarenessEvidence: 1,
    })
    expect(w.locks).toEqual([])
    expect(JSON.stringify([...w.entries, w.mentions, [...w.labels], [...w.readings], [...w.resumed], w.evidence])).toBe(before)
  })

  it('Given a report, should carry counts only and never a word of the entry or the quote', async () => {
    const outcome = await eraseEntryInStore(storeOver(world()), { ...OPTIONS, apply: false })

    const text = formatEraseReport(outcome).join('\n')

    expect(text).not.toContain('hermana')
    expect(text).toMatch(/DRY RUN/)
  })

  it('Given a reading that quotes the entry but cannot be read, should refuse rather than leave the quote behind', async () => {
    const w = world()
    w.readings.set('broken', { id: 'broken', locale: 'es', readingJson: { echo: { moodEntryId: 'entry-a' } }, body: 'b' })

    await expect(eraseEntryInStore(storeOver(w), OPTIONS)).rejects.toThrow(EraseEntryRefusedError)

    expect(w.entries.has('entry-a')).toBe(true)
  })
})
