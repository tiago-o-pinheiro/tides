import { randomUUID } from 'node:crypto'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { FormatRegistry } from '@sinclair/typebox'
const provider = vi.hoisted(() => vi.fn())
vi.mock('../../services/ai/get-memory-extraction', () => ({ getMemoryExtraction: provider }))
import { prisma } from '../../services/db/prisma'
import { dreamMemoryConfig } from '../../services/day-page/dream-memory-config'
import { dreamTextHash } from './use-cases/_dream-memory-gates'
import { extractDreamMemory } from './use-cases/dispatch-dream-memory'
import { recordDreamLabels } from './use-cases/record-dream-labels'
import { DreamEntryRepository } from './repositories/dream-entry.repository'
import { DreamLabelMentionRepository } from './repositories/dream-label-mention.repository'
import { SetDreamLabelRemovedUseCase } from './use-cases/set-dream-label-removed.use-case'
import { GetDreamPageUseCase } from './use-cases/get-dream-page.use-case'
import { GetDreamEntriesUseCase } from './use-cases/get-dream-entries.use-case'
import { GetLabelSourcesUseCase } from '../day-page/use-cases/get-label-sources.use-case'
import { GetEchoesOverviewUseCase } from '../echoes/use-cases/get-echoes-overview.use-case'
import { UserLabelRepository } from '../day-page/repositories/user-label.repository'
import { dreamCursor } from './use-cases/_dream-cursor'
import type { AiMemoryBlock } from '../../services/ai/parse-ai-json'
FormatRegistry.Set('date-time', (s) => Number.isFinite(Date.parse(s)))
FormatRegistry.Set('date', (s) => /^\d{4}-\d{2}-\d{2}$/.test(s))
const block: AiMemoryBlock = {
  themes: [],
  keywords: [],
  moodSignal: null,
  openThread: null,
  people: [{ name: 'Ana', mention: 'Ana' }],
  places: [],
}
const assertLocal = () => {
  const url = new URL(process.env.DATABASE_URL ?? '')
  if (url.hostname !== 'localhost' || url.port !== '5479')
    throw new Error('Requires localhost:5479')
}
describe.skipIf(process.env.HITO3_LOCAL_DB_SPECS !== '1')(
  '3B local DB acceptance (provider mocked)',
  () => {
    const users: string[] = []
    let userId: string
    const createUser = async () => {
      const row = await prisma.user.create({
        data: {
          email: `dream-${randomUUID()}@example.invalid`,
          dreamJournalEnabled: true,
          aiReflectionsEnabled: true,
        },
      })
      users.push(row.id)
      return row.id
    }
    const dream = (key = '2026-10-29', text = 'Ana was by the river.') =>
      prisma.dreamEntry.create({
        data: {
          userId,
          localDayKey: key,
          capturedAt: new Date(`${key}T08:00:00Z`),
          descriptor: 'quiet',
          moodSlot: 2,
          text,
        },
      })
    beforeAll(assertLocal)
    beforeEach(async () => {
      userId = await createUser()
      vi.spyOn(dreamMemoryConfig, 'mode').mockReturnValue('all')
      provider.mockReset().mockResolvedValue(block)
    })
    afterEach(async () => {
      assertLocal()
      vi.restoreAllMocks()
      await prisma.user.deleteMany({ where: { id: { in: users.splice(0) } } })
    })
    it('atomically claims once across concurrent workers and never retries a billed claim after restart', async () => {
      const row = await dream()
      await Promise.all(
        Array.from({ length: 8 }, () =>
          extractDreamMemory(userId, row.id, dreamTextHash(row.text)),
        ),
      )
      expect(provider).toHaveBeenCalledOnce()
      expect(
        (await prisma.dreamEntry.findUniqueOrThrow({ where: { id: row.id } })).memoryVersions,
      ).toBe(1)
      await extractDreamMemory(userId, row.id, dreamTextHash(row.text))
      expect(provider).toHaveBeenCalledOnce()
    })
    it.each(['timeout', '429'])(
      'does not retry a possibly billed %s failure on another worker',
      async (failure) => {
        const row = await dream()
        provider.mockRejectedValue(new Error(failure))
        await expect(extractDreamMemory(userId, row.id, dreamTextHash(row.text))).rejects.toThrow(
          failure,
        )
        await extractDreamMemory(userId, row.id, dreamTextHash(row.text))
        expect(provider).toHaveBeenCalledOnce()
      },
    )
    it('caps sends at four versions and stores later text changes', async () => {
      const row = await dream()
      for (let i = 0; i < 6; i++) {
        const text = `Ana was by the river, version ${i}.`
        await prisma.dreamEntry.update({ where: { id: row.id }, data: { text } })
        await extractDreamMemory(userId, row.id, dreamTextHash(text))
      }
      expect(provider).toHaveBeenCalledTimes(4)
      const stored = await prisma.dreamEntry.findUniqueOrThrow({ where: { id: row.id } })
      expect(stored.memoryVersions).toBe(4)
      expect(stored.text).toContain('version 5')
      expect(await prisma.userMemoryFact.count({ where: { userId } })).toBe(0)
    })
    it('does not resend A after A→B→A edits, even if both provider results were unavailable', async () => {
      const row = await dream()
      provider.mockResolvedValue(null)
      await extractDreamMemory(userId, row.id, dreamTextHash(row.text))
      const second = 'Ana was at home.'
      await prisma.dreamEntry.update({ where: { id: row.id }, data: { text: second } })
      await extractDreamMemory(userId, row.id, dreamTextHash(second))
      await prisma.dreamEntry.update({ where: { id: row.id }, data: { text: row.text } })
      await extractDreamMemory(userId, row.id, dreamTextHash(row.text))
      expect(provider).toHaveBeenCalledTimes(2)
      expect(
        (await prisma.dreamEntry.findUniqueOrThrow({ where: { id: row.id } })).memoryVersions,
      ).toBe(2)
    })
    it('refuses stale hashes and foreign dream ids before writing any labels', async () => {
      const row = await dream()
      await recordDreamLabels(userId, row.id, dreamTextHash('old text'), block)
      await recordDreamLabels('foreign', row.id, dreamTextHash(row.text), block)
      expect(await prisma.dreamLabelMention.count({ where: { dreamEntryId: row.id } })).toBe(0)
    })
    it.each(['ai', 'dreams', 'flag', 'edit', 'delete'] as const)(
      'refuses a provider result after %s changes',
      async (change) => {
        const row = await dream()
        provider.mockImplementation(async () => {
          if (change === 'ai')
            await prisma.user.update({
              where: { id: userId },
              data: { aiReflectionsEnabled: false },
            })
          if (change === 'dreams')
            await prisma.user.update({
              where: { id: userId },
              data: { dreamJournalEnabled: false },
            })
          if (change === 'flag') vi.spyOn(dreamMemoryConfig, 'mode').mockReturnValue('off')
          if (change === 'edit')
            await prisma.dreamEntry.update({ where: { id: row.id }, data: { text: 'a new dream' } })
          if (change === 'delete') await prisma.user.delete({ where: { id: userId } })
          return block
        })
        await extractDreamMemory(userId, row.id, dreamTextHash(row.text))
        expect(provider).toHaveBeenCalledOnce()
        expect(await prisma.dreamLabelMention.count({ where: { dreamEntryId: row.id } })).toBe(0)
      },
    )
    it('preserves removal tombstones across retries and text edits, with idempotent undo', async () => {
      const row = await dream()
      const hash = dreamTextHash(row.text)
      await recordDreamLabels(userId, row.id, hash, block)
      const mention = await prisma.dreamLabelMention.findFirstOrThrow({
        where: { dreamEntryId: row.id },
      })
      const corrections = new SetDreamLabelRemovedUseCase()
      expect(await corrections.execute(userId, row.id, mention.labelId, true)).toEqual([])
      const removedAt = (
        await prisma.dreamLabelMention.findUniqueOrThrow({ where: { id: mention.id } })
      ).removedAt
      await corrections.execute(userId, row.id, mention.labelId, true)
      await recordDreamLabels(userId, row.id, hash, block)
      expect(
        (await prisma.dreamLabelMention.findUniqueOrThrow({ where: { id: mention.id } })).removedAt,
      ).toEqual(removedAt)
      const changed = 'Ana was at home.'
      await new DreamEntryRepository().saveTextEdit(
        userId,
        await prisma.dreamEntry.findUniqueOrThrow({ where: { id: row.id } }),
        { text: changed },
        null,
      )
      await recordDreamLabels(userId, row.id, dreamTextHash(changed), block)
      expect(
        (await prisma.dreamLabelMention.findUniqueOrThrow({ where: { id: mention.id } })).removedAt,
      ).toEqual(removedAt)
      expect((await corrections.execute(userId, row.id, mention.labelId, false))[0]!.span).toBe(
        changed,
      )
    })
    it('rolls back a correction if span refresh fails', async () => {
      const row = await dream()
      await recordDreamLabels(userId, row.id, dreamTextHash(row.text), block)
      const mention = await prisma.dreamLabelMention.findFirstOrThrow({
        where: { dreamEntryId: row.id },
      })
      const repository = new DreamLabelMentionRepository()
      vi.spyOn(repository, 'refresh').mockRejectedValueOnce(new Error('rollback'))
      await expect(repository.setRemoved(userId, row.id, mention.labelId, true)).rejects.toThrow(
        'rollback',
      )
      expect(
        (await prisma.dreamLabelMention.findUniqueOrThrow({ where: { id: mention.id } })).removedAt,
      ).toBeNull()
    })
    it('refreshes exact spans and hides missing mentions without deleting corrections', async () => {
      const row = await dream()
      await recordDreamLabels(userId, row.id, dreamTextHash(row.text), block)
      await new DreamEntryRepository().saveTextEdit(
        userId,
        await prisma.dreamEntry.findUniqueOrThrow({ where: { id: row.id } }),
        { text: 'There was only water.' },
        null,
      )
      const mention = await prisma.dreamLabelMention.findFirstOrThrow({
        where: { dreamEntryId: row.id },
      })
      expect(mention.staleAt).not.toBeNull()
      expect((await new GetDreamPageUseCase().execute(userId, row.id)).labels).toEqual([])
    })
    it('keeps a true flag after a null verdict and rejects edits made during screening', async () => {
      const row = await dream()
      const flagged = await prisma.dreamEntry.update({
        where: { id: row.id },
        data: { safetyFlag: true },
      })
      await new DreamEntryRepository().saveTextEdit(
        userId,
        flagged,
        { text: 'another dream' },
        { verdict: null, textHash: dreamTextHash('another dream') },
      )
      expect(
        (await prisma.dreamEntry.findUniqueOrThrow({ where: { id: row.id } })).safetyFlag,
      ).toBe(true)
      await expect(
        new DreamEntryRepository().saveTextEdit(userId, flagged, { text: 'stale' }, null),
      ).rejects.toMatchObject({ statusCode: 409 })
    })
    it('shares literal names with days and includes dream-only known forms and Ecos evidence', async () => {
      const row = await dream()
      await recordDreamLabels(userId, row.id, dreamTextHash(row.text), block)
      const label = await prisma.userLabel.findFirstOrThrow({ where: { userId, kind: 'person' } })
      expect(await new UserLabelRepository().knownNames(userId)).toContain('Ana')
      expect((await new GetEchoesOverviewUseCase().execute(userId)).people[0]!.labelId).toBe(
        label.id,
      )
      const day = await prisma.moodEntry.create({
        data: {
          userId,
          intensity: 3,
          descriptor: 'quiet',
          moodSlot: 2,
          reflection: 'Ana came by.',
          capturedAt: row.capturedAt,
          localDayKey: row.localDayKey,
        },
      })
      await prisma.labelMention.create({
        data: {
          userId,
          labelId: label.id,
          moodEntryId: day.id,
          mention: 'Ana',
          span: day.reflection,
          capturedAt: day.capturedAt,
        },
      })
      const page = await new GetLabelSourcesUseCase().execute(userId, label.id, { limit: 1 })
      expect(page.rows[0]!.kind).toBe('day')
      const next = await new GetLabelSourcesUseCase().execute(userId, label.id, {
        limit: 1,
        cursor: page.nextCursor!,
      })
      expect(next.rows[0]!.kind).toBe('dream')
      expect(next.nextCursor).toBeNull()
    })
    it('pages dream archives exclusively and retains legacy range semantics', async () => {
      await dream('2026-10-28')
      const newer = await dream('2026-10-29')
      const reader = new GetDreamEntriesUseCase()
      const page = await reader.execute(userId, { withLabels: true, limit: 1 })
      expect(page[0]!.id).toBe(newer.id)
      const next = await reader.execute(userId, {
        withLabels: true,
        limit: 1,
        cursor: dreamCursor(userId, newer.localDayKey, newer.id),
      })
      expect(next[0]!.localDayKey).toBe('2026-10-28')
      const legacy = await reader.execute(userId, { from: '2026-10-29', to: '2026-10-29' })
      expect(legacy).toHaveLength(1)
      expect(legacy[0]).not.toHaveProperty('labels')
    })
    it('uses persisted civil neighbors through DST and never guesses an absent day', async () => {
      const row = await dream('2026-03-29')
      const day = await prisma.moodEntry.create({
        data: {
          userId,
          intensity: 3,
          descriptor: 'quiet',
          reflection: '',
          capturedAt: new Date('2026-03-28T21:00:00Z'),
          localDayKey: '2026-03-28',
        },
      })
      const page = await new GetDreamPageUseCase().execute(userId, row.id)
      expect(page.before?.moodEntryId).toBe(day.id)
      expect(page.after).toBeNull()
      await expect(
        new GetDreamPageUseCase().execute(await createUser(), row.id),
      ).rejects.toMatchObject({ statusCode: 404 })
    })
    it.each(['user', 'label'] as const)(
      'cascades existing dream mentions when their %s is deleted',
      async (kind) => {
        const row = await dream()
        await recordDreamLabels(userId, row.id, dreamTextHash(row.text), block)
        const label = await prisma.userLabel.findFirstOrThrow({ where: { userId } })
        expect(await prisma.dreamLabelMention.count({ where: { dreamEntryId: row.id } })).toBe(1)
        if (kind === 'user') await prisma.user.delete({ where: { id: userId } })
        else await prisma.userLabel.delete({ where: { id: label.id } })
        expect(await prisma.dreamLabelMention.count({ where: { dreamEntryId: row.id } })).toBe(0)
      },
    )

    it('excludes removed, stale and flagged dream evidence and cascades source deletion', async () => {
      const row = await dream()
      await recordDreamLabels(userId, row.id, dreamTextHash(row.text), block)
      const label = await prisma.userLabel.findFirstOrThrow({ where: { userId } })
      await prisma.dreamEntry.update({ where: { id: row.id }, data: { safetyFlag: true } })
      expect((await new GetLabelSourcesUseCase().execute(userId, label.id, {})).rows).toEqual([])
      const page = await new GetDreamPageUseCase().execute(userId, row.id)
      expect(page.support).toBe(true)
      expect(page.dream.text).toBe(row.text)
      expect(page.labels).toEqual([])
      await prisma.dreamEntry.delete({ where: { id: row.id } })
      expect(await prisma.dreamLabelMention.count({ where: { dreamEntryId: row.id } })).toBe(0)
    })
  },
)
