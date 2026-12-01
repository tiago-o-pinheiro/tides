import { createHash, randomUUID } from 'node:crypto'
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { prisma } from '../../services/db/prisma'
import { GetEchoesOverviewUseCase } from './use-cases/get-echoes-overview.use-case'
import { GetOpenThreadsUseCase } from '../day-page/use-cases/get-open-threads.use-case'
import { DropThreadOfferUseCase } from '../day-page/use-cases/drop-thread-offer.use-case'
import { SetThreadChoiceUseCase } from '../day-page/use-cases/set-thread-choice.use-case'
import { ThreadChoiceRepository } from '../day-page/repositories/thread-choice.repository'

const now = new Date('2026-10-29T10:00:00Z')
const since = (days: number) => new Date(now.getTime() - days * 86400000)
const hash = (text: string) => createHash('md5').update(text).digest('hex')

const assertLocal = () => {
  const url = new URL(process.env.DATABASE_URL ?? '')
  if (url.hostname !== 'localhost' || url.port !== '5479') throw new Error('Requires localhost:5479')
}

describe.skipIf(process.env.HITO3_LOCAL_DB_SPECS !== '1')('3A local Docker acceptance', () => {
  const userIds: string[] = []
  let userId: string
  const createUser = async () => {
    const user = await prisma.user.create({ data: { email: `hito3-${randomUUID()}@example.invalid` } })
    userIds.push(user.id)
    return user.id
  }
  const entry = async (age: number, label = 'the move', flagged = false) => {
    const capturedAt = since(age)
    const reflection = `I am carrying ${label}.`
    return prisma.moodEntry.create({ data: {
      userId, intensity: 3, moodSlot: 2, descriptor: 'steady', reflection, safetyFlag: flagged,
      capturedAt, localDayKey: capturedAt.toISOString().slice(0, 10),
      memoryFact: { create: { userId, keywords: [], themes: ['work'], openThread: { label }, sourceTextHash: hash(reflection) } },
    } })
  }
  const mention = async (moodEntryId: string, kind: string, key: string) => {
    const source = await prisma.moodEntry.findUniqueOrThrow({ where: { id: moodEntryId } })
    const label = await prisma.userLabel.upsert({ where: { userId_kind_key: { userId, kind, key } },
      create: { userId, kind, key, display: kind === 'theme' ? null : key }, update: {},
    })
    return prisma.labelMention.create({ data: {
      userId, moodEntryId, labelId: label.id, span: source.reflection, mention: 'carrying', capturedAt: source.capturedAt,
    } })
  }
  beforeAll(() => { assertLocal() })
  beforeEach(async () => { userId = await createUser() })
  afterEach(async () => {
    assertLocal()
    await prisma.user.deleteMany({ where: { id: { in: userIds.splice(0) } } })
  })

  it('returns a first-day empty state, then a saved day without labels', async () => {
    expect(await new GetEchoesOverviewUseCase().execute(userId)).toEqual({ themes: [], people: [], places: [], firstDayKey: null })
    const source = await entry(0)
    expect(await new GetEchoesOverviewUseCase().execute(userId)).toEqual({ themes: [], people: [], places: [], firstDayKey: source.localDayKey })
  })

  it.each([10, 60])('returns bounded, distinct, latest-live labels for a %i-day archive', async (length) => {
    for (let day = 0; day < length; day++) {
      const source = await entry(day)
      await prisma.userMemoryFact.update({ where: { moodEntryId: source.id }, data: { themes: Array.from({ length: 9 }, (_, i) => `theme-${i}`) } })
      for (const kind of ['theme', 'person', 'place']) await mention(source.id, kind, `${kind}-${day % 9}`)
    }
    const result = await new GetEchoesOverviewUseCase().execute(userId)
    expect(result.themes).toHaveLength(6)
    expect(result.people).toHaveLength(8)
    expect(result.places).toHaveLength(8)
    expect(new Set(result.people.map((label) => label.labelId)).size).toBe(8)
    expect(result.people[0]!.key).toBe('person-0')
    expect(result.firstDayKey).toBe(since(length - 1).toISOString().slice(0, 10))
    expect(await prisma.threadChoice.count({ where: { userId } })).toBe(0)
  })

  it('suppresses removed, stale, flagged and foreign label evidence', async () => {
    const sources = await Promise.all([entry(0), entry(1), entry(2, 'the job', true)])
    const removed = await mention(sources[0]!.id, 'person', 'removed')
    const stale = await mention(sources[1]!.id, 'person', 'stale')
    await mention(sources[2]!.id, 'person', 'flagged')
    await prisma.labelMention.update({ where: { id: removed.id }, data: { removedAt: now } })
    await prisma.labelMention.update({ where: { id: stale.id }, data: { staleAt: now } })
    const owner = userId
    userId = await createUser()
    const foreign = await entry(0)
    await mention(foreign.id, 'person', 'foreign')
    expect((await new GetEchoesOverviewUseCase().execute(owner)).people).toEqual([])
  })

  it('does not create choices when listing and never repeats a dropped unchosen offer', async () => {
    const source = await entry(0)
    expect((await new GetOpenThreadsUseCase().execute(userId, 2, now)).items[0]!.sourceEntryId).toBe(source.id)
    expect(await prisma.threadChoice.count({ where: { userId } })).toBe(0)
    await new DropThreadOfferUseCase().execute(userId, source.id, now)
    await new DropThreadOfferUseCase().execute(userId, source.id, now)
    expect(await prisma.threadChoice.count({ where: { userId } })).toBe(1)
    expect((await new GetOpenThreadsUseCase().execute(userId, 2, now)).items).toEqual([])
  })

  it('hides declined, resumed, flagged, stale and expired candidates at the 14-day boundary', async () => {
    const declined = await entry(0)
    const resumed = await entry(1)
    await entry(2, 'flagged', true)
    const stale = await entry(3)
    await entry(15)
    await prisma.threadChoice.createMany({ data: [
      { userId, moodEntryId: declined.id, label: 'the move', declinedAt: now },
      { userId, moodEntryId: resumed.id, label: 'the move', chosenAt: since(1), resumedAt: now },
    ] })
    await prisma.moodEntry.update({ where: { id: stale.id }, data: { reflection: 'A completely different day.' } })
    expect((await new GetOpenThreadsUseCase().execute(userId, 2, now)).items).toEqual([])
    const boundary = await entry(14)
    expect((await new GetOpenThreadsUseCase().execute(userId, 2, now)).items[0]!.sourceEntryId).toBe(boundary.id)
  })

  it('uses chosenAt for a kept past-day thread, replaces the active keep and hides it after expiry', async () => {
    const old = await entry(60)
    const newer = await entry(30)
    const keep = new SetThreadChoiceUseCase()
    await keep.execute(userId, old.id, { choice: 'keep' }, now)
    expect((await new GetOpenThreadsUseCase().execute(userId, 2, now)).items[0]).toMatchObject({ sourceEntryId: old.id, state: 'kept' })
    await keep.execute(userId, newer.id, { choice: 'keep' }, now)
    expect(await prisma.threadChoice.count({ where: { activeFor: userId } })).toBe(1)
    expect((await new GetOpenThreadsUseCase().execute(userId, 2, now)).items[0]!.sourceEntryId).toBe(newer.id)
    expect((await new GetOpenThreadsUseCase().execute(userId, 2, new Date(now.getTime() + 14 * 86400000 + 1))).items).toEqual([])
  })

  it('returns a replaced keep as open until fourteen days from its source, respecting tombstones', async () => {
    const previous = await entry(1)
    const current = await entry(0)
    const keep = new SetThreadChoiceUseCase()
    await keep.execute(userId, previous.id, { choice: 'keep' }, since(1))
    await keep.execute(userId, current.id, { choice: 'keep' }, now)
    const list = (at = now) => new GetOpenThreadsUseCase().execute(userId, 2, at)
    expect((await list()).items).toEqual([
      expect.objectContaining({ sourceEntryId: current.id, state: 'kept' }),
      expect.objectContaining({ sourceEntryId: previous.id, state: 'open' }),
    ])
    const expiry = new Date(previous.capturedAt.getTime() + 14 * 86400000)
    expect((await list(expiry)).items.map((item) => item.sourceEntryId)).toContain(previous.id)
    expect((await list(new Date(expiry.getTime() + 1))).items.map((item) => item.sourceEntryId)).not.toContain(previous.id)
    for (const field of ['declinedAt', 'droppedAt', 'resumedAt'] as const) {
      await prisma.threadChoice.update({ where: { moodEntryId: previous.id }, data: { declinedAt: null, droppedAt: null, resumedAt: null, [field]: now } })
      expect((await list()).items.map((item) => item.sourceEntryId)).not.toContain(previous.id)
    }
  })

  it('denies foreign-source drops and retains one active keep under a race', async () => {
    const a = await entry(0)
    const b = await entry(1)
    const other = await createUser()
    await expect(new DropThreadOfferUseCase().execute(other, a.id, now)).rejects.toMatchObject({ statusCode: 404 })
    const repository = new ThreadChoiceRepository()
    await Promise.all([repository.keep(userId, a.id, 'a', now), repository.keep(userId, b.id, 'b', now)])
    expect(await prisma.threadChoice.count({ where: { activeFor: userId } })).toBe(1)
  })
})
