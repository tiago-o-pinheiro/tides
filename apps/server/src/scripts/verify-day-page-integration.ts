import { Models } from '@tides/models'
import { prisma } from '../services/db/prisma'
import { isUniqueConstraintError } from '../core/errors/prisma-error'
import { fillUnansweredTurns } from '../modules/day-page/use-cases/fill-unanswered-turns'
import { GetKeptThreadUseCase } from '../modules/day-page/use-cases/get-kept-thread.use-case'
import { GetLabelPageUseCase } from '../modules/day-page/use-cases/get-label-page.use-case'
import { DropThreadUseCase } from '../modules/day-page/use-cases/drop-thread.use-case'
import { RecordEntryLabels } from '../modules/day-page/use-cases/record-entry-labels'
import { RefreshMentionSpans } from '../modules/day-page/use-cases/refresh-mention-spans'
import { ResumeThreadUseCase } from '../modules/day-page/use-cases/resume-thread.use-case'
import { SetEntryLabelRemovedUseCase } from '../modules/day-page/use-cases/set-entry-label-removed.use-case'
import { SetThreadChoiceUseCase } from '../modules/day-page/use-cases/set-thread-choice.use-case'
import { EntryReplyRepository } from '../modules/day-page/repositories/entry-reply.repository'
import { ThreadChoiceRepository } from '../modules/day-page/repositories/thread-choice.repository'
import { UserLabelRepository } from '../modules/day-page/repositories/user-label.repository'
import { UserMemoryFactRepository } from '../modules/insights/repositories/user-memory-fact.repository'
import { UpdateMoodEntryUseCase } from '../modules/mood-entry/use-cases/update-mood-entry.use-case'
import { EraseEntryRefusedError, eraseEntryInStore } from './erase-entry-logic'
import { withEraseStore } from './erase-entry-store'

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1', '[::1]', 'host.docker.internal', 'postgres', 'tides-postgres'])
const DAY_MS = 24 * 60 * 60 * 1000

const assertLocalDatabase = (): void => {
  const raw = process.env['DATABASE_URL']
  if (!raw) throw new Error('DATABASE_URL is not set.')
  const host = new URL(raw).hostname
  if (!LOCAL_HOSTS.has(host)) throw new Error(`Refusing to run against non-local database host "${host}".`)
}

type Verdict = { check: string; pass: boolean; evidence: string }
const verdicts: Verdict[] = []
const record = (check: string, pass: boolean, evidence: string): void => {
  verdicts.push({ check, pass, evidence })
}

const stamp = Date.now()
const createdUserIds: string[] = []
let entrySeq = 0

const createUser = async (tag: string): Promise<string> => {
  const user = await prisma.user.create({ data: { email: `hito2-integration+${stamp}-${tag}@example.invalid` } })
  createdUserIds.push(user.id)
  return user.id
}

type EntryOptions = { reflection?: string; capturedAt?: Date; safetyFlag?: boolean }
const createEntry = async (userId: string, options: EntryOptions = {}): Promise<string> => {
  entrySeq += 1
  const entry = await prisma.moodEntry.create({
    data: {
      userId,
      intensity: 3,
      descriptor: 'steady',
      reflection: options.reflection ?? 'Hoy hablé con mi hermana.',
      capturedAt: options.capturedAt ?? new Date(Date.now() - entrySeq * 1000),
      localDayKey: `2099-01-${String(entrySeq).padStart(3, '0')}-${stamp}`,
      safetyFlag: options.safetyFlag ?? false,
    },
  })
  return entry.id
}

const createFact = async (userId: string, moodEntryId: string, openThreadLabel: string | null, themes: string[] = []) =>
  prisma.userMemoryFact.create({
    data: {
      userId,
      moodEntryId,
      keywords: [],
      themes,
      ...(openThreadLabel === null ? {} : { openThread: { label: openThreadLabel, feeling: 'tense' } }),
    },
  })

const activeCount = (userId: string): Promise<number> => prisma.threadChoice.count({ where: { activeFor: userId } })

const check1 = async (userId: string): Promise<void> => {
  const setChoice = new SetThreadChoiceUseCase()
  const rounds = 20
  let violations = 0
  let thrown = 0
  const thrownCodes = new Set<string>()
  for (let round = 0; round < rounds; round += 1) {
    const a = await createEntry(userId)
    const b = await createEntry(userId)
    await createFact(userId, a, `hilo a ${round}`)
    await createFact(userId, b, `hilo b ${round}`)
    const results = await Promise.allSettled([
      setChoice.execute(userId, a, { choice: 'keep' }),
      setChoice.execute(userId, b, { choice: 'keep' }),
    ])
    for (const result of results) {
      if (result.status === 'rejected') {
        thrown += 1
        thrownCodes.add(String((result.reason as { code?: string }).code ?? result.reason))
      }
    }
    if ((await activeCount(userId)) !== 1) violations += 1
    await prisma.threadChoice.deleteMany({ where: { userId } })
  }
  record(
    '1a concurrent keep -> exactly one active ThreadChoice',
    violations === 0,
    `${rounds} rounds, rounds with active!=1: ${violations}, rejected keep calls: ${thrown} ${[...thrownCodes].join(',')}`,
  )

  const first = await createEntry(userId)
  const second = await createEntry(userId)
  await createFact(userId, first, 'primero')
  await createFact(userId, second, 'segundo')
  await setChoice.execute(userId, first, { choice: 'keep' })
  let uniqueRejected = false
  let uniqueCode = 'none'
  try {
    await prisma.threadChoice.create({ data: { userId, moodEntryId: second, label: 'x', chosenAt: new Date(), activeFor: userId } })
  } catch (error) {
    uniqueRejected = isUniqueConstraintError(error)
    uniqueCode = (error as { code?: string }).code ?? 'unknown'
  }
  record('1b unique index rejects a second active row', uniqueRejected, `raw insert of second activeFor=userId -> ${uniqueCode}`)

  await setChoice.execute(userId, second, { choice: 'keep' })
  const afterSwitch = await prisma.threadChoice.findMany({ where: { userId, moodEntryId: { in: [first, second] } }, select: { moodEntryId: true, activeFor: true } })
  const switchedOk =
    afterSwitch.find((row) => row.moodEntryId === second)?.activeFor === userId &&
    afterSwitch.find((row) => row.moodEntryId === first)?.activeFor === null
  record('1c keeping another thread moves the slot', switchedOk, JSON.stringify(afterSwitch))

  await setChoice.execute(userId, second, { choice: 'decline' })
  const declined = await prisma.threadChoice.findUniqueOrThrow({ where: { moodEntryId: second } })
  record(
    '1d decline releases the slot',
    declined.activeFor === null && declined.declinedAt !== null && declined.chosenAt === null && (await activeCount(userId)) === 0,
    `activeFor=${declined.activeFor} declinedAt set=${declined.declinedAt !== null} chosenAt=${declined.chosenAt}`,
  )

  await setChoice.execute(userId, first, { choice: 'keep' })
  const firstRow = await prisma.threadChoice.findUniqueOrThrow({ where: { moodEntryId: first } })
  await new DropThreadUseCase().execute(userId, firstRow.id)
  const dropped = await prisma.threadChoice.findUniqueOrThrow({ where: { id: firstRow.id } })
  record('1e drop clears the slot', dropped.activeFor === null && dropped.droppedAt !== null, `activeFor=${dropped.activeFor} droppedAt set=${dropped.droppedAt !== null}`)

  await setChoice.execute(userId, first, { choice: 'keep' })
  const reKept = await prisma.threadChoice.findUniqueOrThrow({ where: { moodEntryId: first } })
  const resumed = await new ResumeThreadUseCase().execute(userId, reKept.id, second)
  const afterResume = await prisma.threadChoice.findUniqueOrThrow({ where: { id: reKept.id } })
  await setChoice.execute(userId, second, { choice: 'keep' })
  record(
    '1f resume frees the slot',
    resumed?.label === 'primero' && afterResume.activeFor === null && afterResume.resumedAt !== null && (await activeCount(userId)) === 1,
    `resume label=${resumed?.label} activeFor=${afterResume.activeFor} resumedAt set=${afterResume.resumedAt !== null}, new keep active count=${await activeCount(userId)}`,
  )
}

const check2 = async (userId: string): Promise<void> => {
  const now = new Date()
  const repository = new ThreadChoiceRepository()
  const getKept = new GetKeptThreadUseCase()
  const entry = await createEntry(userId)
  await prisma.threadChoice.deleteMany({ where: { userId } })

  await repository.keep(userId, entry, 'hilo viejo', new Date(now.getTime() - 15 * DAY_MS))
  const old = await getKept.execute(userId, now)

  await repository.keep(userId, entry, 'hilo reciente', new Date(now.getTime() - 13 * DAY_MS))
  const recent = await getKept.execute(userId, now)

  await prisma.moodEntry.update({ where: { id: entry }, data: { safetyFlag: true } })
  const flagged = await getKept.execute(userId, now)
  await prisma.moodEntry.update({ where: { id: entry }, data: { safetyFlag: false } })

  record(
    '2 kept-thread read (15d null, 13d returned, flagged null)',
    old === null && recent !== null && recent.sourceEntryId === entry && flagged === null,
    `15d=${JSON.stringify(old)} 13d=${JSON.stringify(recent)} flagged=${JSON.stringify(flagged)}`,
  )
}

const check3 = async (): Promise<void> => {
  const userId = await createUser('names')
  const liveEntry = await createEntry(userId)
  const flaggedEntry = await createEntry(userId, { safetyFlag: true })
  const base = Date.now() - 365 * DAY_MS
  const makeLabel = (kind: string, key: string, display: string | null, offset: number) =>
    prisma.userLabel.create({ data: { userId, kind, key, display, lastSeenAt: new Date(base + offset * 1000) } })
  const mention = (labelId: string, moodEntryId: string, extra: { removedAt?: Date; staleAt?: Date } = {}) =>
    prisma.labelMention.create({
      data: { userId, labelId, moodEntryId, mention: 'm', span: 'm', capturedAt: new Date(), ...extra },
    })

  const excluded = {
    theme: await makeLabel('theme', 'work', 'Work', 1),
    removed: await makeLabel('person', 'removed', 'Removed', 2),
    stale: await makeLabel('person', 'stale', 'Stale', 3),
    flagged: await makeLabel('person', 'flagged', 'Flagged', 4),
    nodisplay: await makeLabel('person', 'nodisplay', null, 5),
    nomention: await makeLabel('place', 'nomention', 'NoMention', 6),
  }
  await mention(excluded.theme.id, liveEntry)
  await mention(excluded.removed.id, liveEntry, { removedAt: new Date() })
  await mention(excluded.stale.id, liveEntry, { staleAt: new Date() })
  await mention(excluded.flagged.id, flaggedEntry)
  await mention(excluded.nodisplay.id, liveEntry)

  const newestFirst: string[] = []
  const total = 45
  for (let index = 0; index < total; index += 1) {
    const kind = index % 2 === 0 ? 'person' : 'place'
    const label = await makeLabel(kind, `n${index}`, `Name ${index}`, 100 + index)
    await mention(label.id, liveEntry)
    newestFirst.unshift(label.display as string)
  }
  const names = await new UserLabelRepository().knownNames(userId)
  const expected = newestFirst.slice(0, 40)
  const sameOrder = names.length === expected.length && names.every((name, index) => name === expected[index])
  const leaked = names.filter((name) => ['Work', 'Removed', 'Stale', 'Flagged', 'NoMention'].includes(name))
  record(
    '3 knownNames relation filter',
    sameOrder && leaked.length === 0,
    `count=${names.length} (expected 40 of ${total} eligible), leaked excluded names=[${leaked.join(',')}], first=${names[0]} last=${names[names.length - 1]}, order matches lastSeenAt desc=${sameOrder}`,
  )
}

const check4and5 = async (userId: string): Promise<void> => {
  const [themeA, themeB] = Models.MEMORY_THEMES as readonly string[]
  if (!themeA || !themeB) throw new Error('MEMORY_THEMES is empty')
  const reflection =
    'Hoy hablé con mi hermana Marta. Le escribí a mi hermana después, desde la oficina. Su hermana vino de Girona. Me pesa el trabajo y la familia.'
  const entry = await createEntry(userId, { reflection })
  await createFact(userId, entry, null, [themeA, themeB])
  const block = {
    keywords: [],
    moodSignal: null,
    themes: [themeA, themeB],
    openThread: null,
    themeWords: { [themeA]: 'el trabajo', [themeB]: 'la familia' },
    people: [
      { name: 'mi hermana', mention: 'mi hermana' },
      { name: 'hermana', mention: 'hermana' },
      { name: 'a mi hermana', mention: 'a mi hermana' },
      { name: 'su hermana', mention: 'su hermana' },
      { name: 'Marta', mention: 'Marta' },
    ],
    places: [{ name: 'Girona', mention: 'Girona' }],
  }
  const recorder = new RecordEntryLabels()
  await recorder.execute({ userId, moodEntryId: entry, block })
  const snapshot = async () =>
    prisma.labelMention.findMany({
      where: { moodEntryId: entry },
      include: { label: true },
      orderBy: { label: { key: 'asc' } },
    })
  const first = await snapshot()
  const substringsOk = first.every((row) => reflection.includes(row.mention) && reflection.includes(row.span))
  const keys = first.map((row) => `${row.label.kind}:${row.label.key}`)
  const hermanaLabels = first.filter((row) => row.label.key === 'hermana')
  const suLabel = first.filter((row) => row.label.key === 'su hermana')
  const userLabelsAfterFirst = await prisma.userLabel.count({ where: { userId } })

  await recorder.execute({ userId, moodEntryId: entry, block })
  const second = await snapshot()
  const labelsAfterSecond = await prisma.userLabel.count({ where: { userId } })
  const duplicates = second.length !== new Set(second.map((row) => row.labelId)).size

  record(
    '4a mention/span are substrings of the reflection',
    first.length > 0 && substringsOk,
    `${first.length} mentions: ${first.map((row) => `${row.label.key}="${row.mention}"`).join(' | ')}`,
  )
  record(
    '4b hermana / a mi hermana reuse the mi hermana label; su hermana separate',
    hermanaLabels.length === 1 && suLabel.length === 1 && keys.filter((key) => key === 'person:hermana').length === 1,
    `keys=${keys.join(',')}`,
  )
  record(
    '4c second run creates no duplicates',
    !duplicates && second.length === first.length && labelsAfterSecond === userLabelsAfterFirst,
    `mentions ${first.length} -> ${second.length}, user labels ${userLabelsAfterFirst} -> ${labelsAfterSecond}`,
  )

  const themeLabel = first.find((row) => row.label.kind === 'theme' && row.label.key === themeA)
  if (!themeLabel) throw new Error('theme label missing')
  const remover = new SetEntryLabelRemovedUseCase()
  const themesOf = async (): Promise<unknown> => (await prisma.userMemoryFact.findUniqueOrThrow({ where: { moodEntryId: entry } })).themes

  const afterRemove = await remover.execute(userId, entry, themeLabel.labelId, true)
  const removedRow = await prisma.labelMention.findUniqueOrThrow({ where: { moodEntryId_labelId: { moodEntryId: entry, labelId: themeLabel.labelId } } })
  const themesAfterRemove = (await themesOf()) as string[]
  const removeOk =
    removedRow.removedAt !== null &&
    !themesAfterRemove.includes(themeA) &&
    themesAfterRemove.includes(themeB) &&
    !afterRemove.some((label) => label.labelId === themeLabel.labelId)

  await recorder.execute({ userId, moodEntryId: entry, block })
  const stillRemoved = await prisma.labelMention.findUniqueOrThrow({ where: { moodEntryId_labelId: { moodEntryId: entry, labelId: themeLabel.labelId } } })
  const rerunOk = stillRemoved.removedAt !== null && !((await themesOf()) as string[]).includes(themeA)

  const afterUndo = await remover.execute(userId, entry, themeLabel.labelId, false)
  const undoneRow = await prisma.labelMention.findUniqueOrThrow({ where: { moodEntryId_labelId: { moodEntryId: entry, labelId: themeLabel.labelId } } })
  const themesAfterUndo = (await themesOf()) as string[]
  const undoOk = undoneRow.removedAt === null && themesAfterUndo.includes(themeA) && afterUndo.some((label) => label.labelId === themeLabel.labelId)

  record(
    '5a removal sets removedAt and drops the theme key from UserMemoryFact.themes',
    removeOk,
    `removedAt set=${removedRow.removedAt !== null}, themes after remove=${JSON.stringify(themesAfterRemove)}`,
  )
  record('5b undo restores removedAt=null and the theme key', undoOk, `removedAt=${undoneRow.removedAt}, themes after undo=${JSON.stringify(themesAfterUndo)}`)
  record('5c re-running label recording does not un-remove', rerunOk, `removedAt still set=${stillRemoved.removedAt !== null}`)

  await remover.execute(userId, entry, themeLabel.labelId, true)
  const editedReflection = 'Hoy hablé con mi hermana Marta. Le escribí a mi hermana después, desde la oficina. Su hermana vino de Girona.'
  await prisma.moodEntry.update({ where: { id: entry }, data: { reflection: editedReflection } })
  await new RefreshMentionSpans().execute({ moodEntryId: entry })
  const refreshed = await snapshot()
  const byKey = (key: string) => refreshed.find((row) => row.label.key === key)
  const vanished = byKey(themeB)
  const removedAfterEdit = byKey(themeA)
  const kept = byKey('marta')
  record(
    '5d refreshMentionSpans: vanished -> stale, removed stays removed, present stays live',
    vanished?.staleAt !== null &&
      vanished?.removedAt === null &&
      removedAfterEdit?.removedAt !== null &&
      kept?.staleAt === null &&
      kept?.removedAt === null,
    `vanished(${themeB}) staleAt set=${vanished?.staleAt != null} removedAt=${vanished?.removedAt}; removed(${themeA}) removedAt set=${removedAfterEdit?.removedAt != null}; marta staleAt=${kept?.staleAt}`,
  )
}

const check6 = async (userId: string): Promise<void> => {
  const label = await prisma.userLabel.create({ data: { userId, kind: 'person', key: 'pagetest', display: 'Pagetest' } })
  const t = Date.now() - 100 * DAY_MS
  const offsets = [10, 5, 5, 5, 3, 2, 1]
  const entryByMention = new Map<string, string>()
  const mentionIds: string[] = []
  for (const days of offsets) {
    const capturedAt = new Date(t + days * DAY_MS)
    const entry = await createEntry(userId, { capturedAt })
    const row = await prisma.labelMention.create({
      data: { userId, labelId: label.id, moodEntryId: entry, mention: 'm', span: `span ${days}`, capturedAt },
    })
    entryByMention.set(row.id, entry)
    mentionIds.push(row.id)
  }
  const all = await prisma.labelMention.findMany({ where: { labelId: label.id } })
  const expectedOrder = [...all]
    .sort((a, b) => b.capturedAt.getTime() - a.capturedAt.getTime() || (a.id < b.id ? -1 : 1))
    .map((row) => entryByMention.get(row.id) as string)

  const pager = new GetLabelPageUseCase()
  const seen: string[] = []
  let cursor: string | undefined
  let pages = 0
  let lastCursor: string | null = 'unset'
  do {
    const page = await pager.execute(userId, label.id, { limit: 2, ...(cursor === undefined ? {} : { cursor }) })
    seen.push(...page.rows.map((row) => row.moodEntryId))
    lastCursor = page.nextCursor
    cursor = page.nextCursor ?? undefined
    pages += 1
  } while (cursor !== undefined && pages < 20)
  record(
    '6 label page keyset: every row once, (capturedAt desc, id) order, last cursor null',
    JSON.stringify(seen) === JSON.stringify(expectedOrder) && new Set(seen).size === offsets.length && lastCursor === null,
    `${offsets.length} mentions (3 sharing capturedAt), ${pages} pages of 2, rows seen=${seen.length}, distinct=${new Set(seen).size}, order matches=${JSON.stringify(seen) === JSON.stringify(expectedOrder)}, last nextCursor=${lastCursor}`,
  )
}

const check7 = async (userId: string): Promise<void> => {
  const repository = new EntryReplyRepository()
  const entry = await createEntry(userId)
  const base = { userId, moodEntryId: entry, safetyFlag: false, locale: 'es' }
  const code = (error: unknown): string => (error as { code?: string }).code ?? 'none'
  const attempt = async (turn: number, clientTurnId: string): Promise<string> => {
    try {
      await repository.insert({ ...base, turn, clientTurnId, text: `t${turn}` })
      return 'ok'
    } catch (error) {
      return code(error)
    }
  }
  const t1 = await attempt(1, `c1-${stamp}`)
  const dupTurn = await attempt(1, `c1b-${stamp}`)
  const dupClient = await attempt(2, `c1-${stamp}`)
  const t2 = await attempt(2, `c2-${stamp}`)
  const t3 = await attempt(3, `c3-${stamp}`)
  const raceEntry = await createEntry(userId)
  const race = await Promise.all(
    [`r1-${stamp}`, `r2-${stamp}`].map(async (clientTurnId) => {
      try {
        await repository.insert({ ...base, moodEntryId: raceEntry, turn: 1, clientTurnId, text: 'race' })
        return 'ok'
      } catch (error) {
        return code(error)
      }
    }),
  )
  record(
    '7a unique (moodEntryId, turn) rejects duplicate turn',
    t1 === 'ok' && dupTurn === 'P2002' && t2 === 'ok' && race.filter((r) => r === 'ok').length === 1 && race.includes('P2002'),
    `turn1=${t1}, duplicate turn1=${dupTurn}, turn2=${t2}, concurrent two turn-1 inserts=[${race.join(',')}]`,
  )
  record(
    '7b third turn is rejected by the DB CHECK (turn BETWEEN 1 AND 2), behind the app-level REPLY_TURNS_MAX in canReply',
    t3 !== 'ok',
    `turn3 insert -> ${t3} (REPLY_TURNS_MAX=${Models.REPLY_TURNS_MAX})`,
  )
  record('7c unique (userId, clientTurnId) makes retry idempotent at DB level', dupClient === 'P2002', `reused clientTurnId on a new turn -> ${dupClient}`)

  const fillEntry = await createEntry(userId)
  const makeReply = (turn: number, ageMs: number, clientTurnId: string) =>
    prisma.entryReply.create({
      data: { ...base, moodEntryId: fillEntry, turn, clientTurnId, text: 'q', createdAt: new Date(Date.now() - ageMs) },
    })
  await makeReply(1, 120_000, `f1-${stamp}`)
  await makeReply(2, 10_000, `f2-${stamp}`)
  const filled = await fillUnansweredTurns(fillEntry, new Date())
  const rows = await prisma.entryReply.findMany({ where: { moodEntryId: fillEntry }, orderBy: { turn: 'asc' } })
  record(
    '7d fillUnansweredTurns fills >60s, leaves newer',
    filled === 1 && rows[0]?.answer !== null && rows[0]?.answerSource === 'canned' && rows[1]?.answer === null,
    `filled=${filled}, turn1 answerSource=${rows[0]?.answerSource}, turn2 answer=${rows[1]?.answer}`,
  )
}

const check8 = async (userId: string): Promise<void> => {
  const useCase = new UpdateMoodEntryUseCase()
  const writeEntry = useCase['writeEntry'].bind(useCase)
  const entry = await createEntry(userId, { reflection: '' })
  const first = await writeEntry(entry, '', { reflection: 'primeras palabras' })
  const afterFirst = await prisma.moodEntry.findUniqueOrThrow({ where: { id: entry } })
  await writeEntry(entry, null, { reflection: '' })
  const second = await writeEntry(entry, '', { reflection: 'otras palabras' })
  const afterSecond = await prisma.moodEntry.findUniqueOrThrow({ where: { id: entry } })

  const raceEntry = await createEntry(userId, { reflection: '' })
  const raced = await Promise.all([
    writeEntry(raceEntry, '', { reflection: 'a' }),
    writeEntry(raceEntry, '', { reflection: 'b' }),
  ])
  const claims = raced.filter((result) => result.claimedFirstWords).length
  record(
    '8 first-words claim once per entry',
    first.claimedFirstWords && afterFirst.firstWordsReadingAt !== null && !second.claimedFirstWords && afterSecond.reflection === 'otras palabras' && claims === 1,
    `first claim=${first.claimedFirstWords}, re-written claim=${second.claimedFirstWords}, firstWordsReadingAt unchanged=${afterFirst.firstWordsReadingAt?.getTime() === afterSecond.firstWordsReadingAt?.getTime()}, concurrent claims=${claims}`,
  )
}

const check10 = async (userId: string): Promise<void> => {
  const [themeA, themeB, themeC] = Models.MEMORY_THEMES as readonly string[]
  if (!themeA || !themeB || !themeC) throw new Error('MEMORY_THEMES has fewer than three entries')
  const entry = await createEntry(userId, { reflection: 'Hoy hablé de todo un poco.' })
  await createFact(userId, entry, null, [themeA, themeB, themeC])
  const labels = await Promise.all(
    [themeA, themeB].map((key) => prisma.userLabel.create({ data: { userId, kind: 'theme', key, display: key } })),
  )
  for (const label of labels) {
    await prisma.labelMention.create({
      data: { userId, labelId: label.id, moodEntryId: entry, mention: label.key, span: label.key, capturedAt: new Date() },
    })
  }
  const remover = new SetEntryLabelRemovedUseCase()
  await Promise.all(labels.map((label) => remover.execute(userId, entry, label.id, true)))
  const themes = (await prisma.userMemoryFact.findUniqueOrThrow({ where: { moodEntryId: entry } })).themes as string[]
  record(
    '10a two concurrent theme removals on one entry both land in fact.themes',
    themes.length === 1 && themes[0] === themeC,
    `themes after concurrent removals=${JSON.stringify(themes)}`,
  )

  const interleavedEntry = await createEntry(userId, { reflection: 'Hoy llamé a Marta.' })
  const personLabel = await prisma.userLabel.create({ data: { userId, kind: 'person', key: 'martaedit', display: 'Marta' } })
  await prisma.labelMention.create({
    data: { userId, labelId: personLabel.id, moodEntryId: interleavedEntry, mention: 'Marta', span: 'Hoy llamé a Marta.', capturedAt: new Date() },
  })
  const refresh = new RefreshMentionSpans()
  const lockHolder = prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "MoodEntry" WHERE "id" = ${interleavedEntry} FOR UPDATE`
    await tx.moodEntry.update({ where: { id: interleavedEntry }, data: { reflection: 'Hoy salí sola.' } })
    await new Promise((resolve) => setTimeout(resolve, 400))
  })
  await new Promise((resolve) => setTimeout(resolve, 100))
  await refresh.execute({ moodEntryId: interleavedEntry })
  await lockHolder
  const afterInterleave = await prisma.labelMention.findUniqueOrThrow({
    where: { moodEntryId_labelId: { moodEntryId: interleavedEntry, labelId: personLabel.id } },
  })
  record(
    '10b a refresh queued behind a competing edit reads the text that edit stored and marks the vanished mention stale',
    afterInterleave.staleAt !== null,
    `staleAt set=${afterInterleave.staleAt !== null}`,
  )

  const caseEntry = await createEntry(userId, { reflection: 'Hoy llamé a marta.' })
  const caseLabel = await prisma.userLabel.create({ data: { userId, kind: 'person', key: 'martacase', display: 'Marta' } })
  await prisma.labelMention.create({
    data: { userId, labelId: caseLabel.id, moodEntryId: caseEntry, mention: 'Marta', span: 'Hoy llamé a Marta.', capturedAt: new Date() },
  })
  await refresh.execute({ moodEntryId: caseEntry })
  const afterCase = await prisma.labelMention.findUniqueOrThrow({
    where: { moodEntryId_labelId: { moodEntryId: caseEntry, labelId: caseLabel.id } },
  })
  record(
    '10c a case-only edit stores the mention exactly as it now reads in the text',
    afterCase.mention === 'marta' && afterCase.span === 'Hoy llamé a marta.' && afterCase.staleAt === null,
    `mention="${afterCase.mention}" span="${afterCase.span}"`,
  )
}

const check11 = async (userId: string): Promise<void> => {
  const [themeA, themeB] = Models.MEMORY_THEMES as readonly string[]
  if (!themeA || !themeB) throw new Error('MEMORY_THEMES has fewer than two entries')
  const factInput = (moodEntryId: string) => ({
    userId,
    moodEntryId,
    keywords: [],
    moodSignal: null,
    themes: [themeA, themeB],
    openThread: null,
    lens: 'gestalt' as const,
  })
  const factRepository = new UserMemoryFactRepository()
  const themeMention = async (moodEntryId: string) => {
    const label = await prisma.userLabel.upsert({
      where: { userId_kind_key: { userId, kind: 'theme', key: themeA } },
      create: { userId, kind: 'theme', key: themeA },
      update: {},
    })
    await prisma.labelMention.create({
      data: { userId, labelId: label.id, moodEntryId, mention: themeA, span: themeA, capturedAt: new Date() },
    })
    return label.id
  }

  const queuedEntry = await createEntry(userId)
  await themeMention(queuedEntry)
  const removalHolder = prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "MoodEntry" WHERE "id" = ${queuedEntry} FOR UPDATE`
    await tx.labelMention.updateMany({ where: { moodEntryId: queuedEntry }, data: { removedAt: new Date() } })
    await new Promise((resolve) => setTimeout(resolve, 400))
  })
  await new Promise((resolve) => setTimeout(resolve, 100))
  await factRepository.recordWithoutRemovedThemes(factInput(queuedEntry))
  await removalHolder
  const queuedFact = await prisma.userMemoryFact.findUniqueOrThrow({ where: { moodEntryId: queuedEntry } })
  record(
    '11a a fact write queued behind a removal, with no fact row yet, ends without the removed key',
    JSON.stringify(queuedFact.themes) === JSON.stringify([themeB]),
    `themes=${JSON.stringify(queuedFact.themes)}`,
  )

  const remover = new SetEntryLabelRemovedUseCase()
  const rounds = 10
  let leaked = 0
  for (let round = 0; round < rounds; round += 1) {
    const entry = await createEntry(userId)
    const labelId = await themeMention(entry)
    if (round % 2 === 0) await createFact(userId, entry, null, [themeA, themeB])
    await Promise.all([factRepository.recordWithoutRemovedThemes(factInput(entry)), remover.execute(userId, entry, labelId, true)])
    const themes = (await prisma.userMemoryFact.findUniqueOrThrow({ where: { moodEntryId: entry } })).themes as string[]
    if (themes.includes(themeA)) leaked += 1
  }
  record(
    '11b a fact write racing a removal on real Postgres never keeps the removed key, with or without a fact row',
    leaked === 0,
    `rounds=${rounds}, leaked=${leaked}`,
  )

  const editedEntry = await createEntry(userId, { reflection: 'Hoy llamé a Marta.' })
  const person = await prisma.userLabel.create({ data: { userId, kind: 'person', key: 'martarecord', display: 'Marta' } })
  await prisma.labelMention.create({
    data: { userId, labelId: person.id, moodEntryId: editedEntry, mention: 'Marta', span: 'Hoy llamé a Marta.', capturedAt: new Date() },
  })
  const staleAt = new Date()
  const editHolder = prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT "id" FROM "MoodEntry" WHERE "id" = ${editedEntry} FOR UPDATE`
    await tx.moodEntry.update({ where: { id: editedEntry }, data: { reflection: 'Hoy salí sola.' } })
    await tx.labelMention.updateMany({ where: { moodEntryId: editedEntry }, data: { staleAt } })
    await new Promise((resolve) => setTimeout(resolve, 400))
  })
  await new Promise((resolve) => setTimeout(resolve, 100))
  await new RecordEntryLabels().execute({
    userId,
    moodEntryId: editedEntry,
    block: { keywords: [], moodSignal: null, themes: [], openThread: null, people: [{ name: 'Marta', mention: 'Marta' }], places: [] },
  })
  await editHolder
  const afterRecord = await prisma.labelMention.findUniqueOrThrow({
    where: { moodEntryId_labelId: { moodEntryId: editedEntry, labelId: person.id } },
  })
  record(
    '11c RecordEntryLabels queued behind an edit that removed the name leaves the mention stale',
    afterRecord.staleAt !== null && afterRecord.mention === 'Marta',
    `staleAt set=${afterRecord.staleAt !== null}`,
  )

  const boundaryEntry = await createEntry(userId, { reflection: 'Hoy fue largo, mañana más. Ana me llamó por la noche.' })
  await new RecordEntryLabels().execute({
    userId,
    moodEntryId: boundaryEntry,
    block: { keywords: [], moodSignal: null, themes: [], openThread: null, people: [{ name: 'Ana', mention: 'Ana' }], places: [{ name: 'Eva', mention: 'Eva' }] },
  })
  const boundaryRows = await prisma.labelMention.findMany({ where: { moodEntryId: boundaryEntry }, include: { label: true } })
  const ana = boundaryRows.find((row) => row.label.key === 'ana')
  record(
    '11d a name inside another word (mañana) is not a mention; the whole word is found with its own sentence',
    boundaryRows.length === 1 && ana !== undefined && ana.span === 'Ana me llamó por la noche.' && ana.mention === 'Ana',
    `rows=${boundaryRows.map((row) => `${row.label.key}="${row.span}"`).join(' | ')}`,
  )
}

const check12 = async (userId: string): Promise<void> => {
  const rounds = 10
  let complete = 0
  for (let round = 0; round < rounds; round += 1) {
    const first = `Ana${round}x`
    const second = `Bia${round}x`
    const reflection = `Hoy hablé con ${first} y con ${second}.`
    const [forward, reversed] = [await createEntry(userId, { reflection }), await createEntry(userId, { reflection })]
    const person = (name: string) => ({ name, mention: name })
    const blockOf = (people: ReturnType<typeof person>[]) => ({ keywords: [], moodSignal: null, themes: [], openThread: null, people, places: [] })
    await Promise.all([
      new RecordEntryLabels().execute({ userId, moodEntryId: forward, block: blockOf([person(first), person(second)]) }),
      new RecordEntryLabels().execute({ userId, moodEntryId: reversed, block: blockOf([person(second), person(first)]) }),
    ])
    const counts = await Promise.all([forward, reversed].map((moodEntryId) => prisma.labelMention.count({ where: { moodEntryId } })))
    if (counts.every((count) => count === 2)) complete += 1
  }
  record(
    '12 concurrent entries listing the same new names in opposite order both write all their labels',
    complete === rounds,
    `rounds complete=${complete}/${rounds}`,
  )
}

const check13 = async (userId: string, otherUserId: string): Promise<void> => {
  const quote = 'No le dije nada a mi hermana.'
  const erased = await createEntry(userId, { reflection: `Hoy hablé con Ana. ${quote}` })
  const kept = await createEntry(userId)
  const foreign = await createEntry(otherUserId)
  await createFact(userId, erased, 'hermana')
  await prisma.entryReply.create({ data: { userId, moodEntryId: erased, turn: 1, clientTurnId: `erase-${stamp}`, text: 'una respuesta', locale: 'es' } })
  await prisma.threadChoice.create({ data: { userId, moodEntryId: erased, label: 'hermana', chosenAt: new Date() } })
  await prisma.threadChoice.create({ data: { userId, moodEntryId: kept, label: 'otra', declinedAt: new Date(), resumedInEntryId: erased } })
  const mention = (labelId: string, moodEntryId: string) =>
    prisma.labelMention.create({ data: { userId, labelId, moodEntryId, mention: 'x', span: 'y', capturedAt: new Date() } })
  const onlyErased = await prisma.userLabel.create({ data: { userId, kind: 'person', key: `solo-${stamp}` } })
  const shared = await prisma.userLabel.create({ data: { userId, kind: 'person', key: `compartida-${stamp}` } })
  await mention(onlyErased.id, erased)
  await mention(shared.id, erased)
  await mention(shared.id, kept)
  const reading = (echoEntryId: string) => ({
    version: 1,
    paragraphs: ['Hoy hablaste de tu hermana.'],
    echo: { text: quote, moodEntryId: echoEntryId, localDayKey: '2026-10-01', lead: 'Hace unos días escribiste', after: 1 },
    question: null,
    care: false,
  })
  const insight = (ownerId: string, moodEntryId: string, echoEntryId: string) =>
    prisma.insightItem.create({
      data: {
        userId: ownerId,
        moodEntryId,
        cadence: 'daily',
        source: 'ai',
        locale: 'es',
        title: 't',
        body: `Hoy hablaste de tu hermana.\n\n«${quote}»`,
        contextJson: {},
        readingJson: reading(echoEntryId),
      },
    })
  const quoting = await insight(userId, kept, erased)
  const otherQuoting = await insight(otherUserId, foreign, erased)
  const hypothesis = await prisma.awarenessHypothesis.create({
    data: {
      userId, recordId: `erase-${stamp}`, key: 'k', subject: 's', kind: 'k', statementKey: 'k', params: {}, basedOn: [], confidence: {},
      support: 0.5, supportDay: '2026-10-01', unseenActiveDays: 0, contradictions: 0, status: 'active',
      validFrom: new Date(), recordedAt: new Date(), lastSeenAt: new Date(),
    },
  })
  await prisma.awarenessEvidence.createMany({
    data: [`event:${erased}`, `event:${kept}`].map((evidenceId) => ({ userId, hypothesisId: hypothesis.id, evidenceId, weight: 0.5 })),
  })

  const snapshot = async () => ({
    entries: await prisma.moodEntry.count({ where: { userId } }),
    labels: await prisma.userLabel.count({ where: { userId } }),
    mentions: await prisma.labelMention.count({ where: { userId } }),
    evidence: await prisma.awarenessEvidence.count({ where: { userId } }),
  })
  const before = await snapshot()
  const dry = await withEraseStore((store) => eraseEntryInStore(store, { entryId: erased, userId, apply: false }))
  const afterDry = await snapshot()
  record(
    '13a erase dry run reports counts and changes nothing',
    !dry.applied && JSON.stringify(before) === JSON.stringify(afterDry) && dry.counts.orphanLabels === 1 && dry.counts.echoesScrubbed === 1,
    `before=${JSON.stringify(before)} afterDry=${JSON.stringify(afterDry)} counts=${JSON.stringify(dry.counts)}`,
  )

  let refused = false
  try {
    await withEraseStore((store) => eraseEntryInStore(store, { entryId: foreign, userId, apply: true }))
  } catch (error) {
    refused = error instanceof EraseEntryRefusedError
  }
  record('13b erase refuses another user\'s entry and leaves it', refused && (await prisma.moodEntry.count({ where: { id: foreign } })) === 1, `refused=${refused}`)

  const applied = await withEraseStore((store) => eraseEntryInStore(store, { entryId: erased, userId, apply: true }))
  const ownRowsLeft =
    (await prisma.moodEntry.count({ where: { id: erased } })) +
    (await prisma.userMemoryFact.count({ where: { moodEntryId: erased } })) +
    (await prisma.entryReply.count({ where: { moodEntryId: erased } })) +
    (await prisma.threadChoice.count({ where: { moodEntryId: erased } })) +
    (await prisma.labelMention.count({ where: { moodEntryId: erased } }))
  record('13c erase removes the entry and every row that cascades from it', applied.applied && ownRowsLeft === 0, `ownRowsLeft=${ownRowsLeft}`)

  record(
    '13d erase drops the label only that entry mentioned and keeps the one mentioned elsewhere',
    (await prisma.userLabel.count({ where: { id: onlyErased.id } })) === 0 && (await prisma.userLabel.count({ where: { id: shared.id } })) === 1,
    `orphanLabels=${applied.counts.orphanLabels}`,
  )

  const scrubbed = await prisma.insightItem.findUnique({ where: { id: quoting.id } })
  const scrubbedReading = scrubbed?.readingJson as { echo: unknown } | null
  const foreignRow = await prisma.insightItem.findUnique({ where: { id: otherQuoting.id } })
  record(
    '13e erase scrubs the echo and its quoted sentence from the user\'s other readings, and touches nobody else\'s',
    scrubbedReading?.echo === null && !(scrubbed?.body ?? '').includes(quote) && (foreignRow?.body ?? '').includes(quote),
    `echo=${scrubbedReading?.echo === null ? 'null' : 'kept'} bodyHasQuote=${(scrubbed?.body ?? '').includes(quote)}`,
  )

  const resumed = await prisma.threadChoice.findUnique({ where: { moodEntryId: kept }, select: { resumedInEntryId: true } })
  const evidenceLeft = await prisma.awarenessEvidence.findMany({ where: { userId }, select: { evidenceId: true } })
  record(
    '13f erase clears the resumed-thread link and the awareness evidence that named the entry',
    resumed?.resumedInEntryId === null && evidenceLeft.length === 1 && evidenceLeft[0]?.evidenceId === `event:${kept}`,
    `resumedInEntryId=${String(resumed?.resumedInEntryId)} evidence=${evidenceLeft.length}`,
  )
}

const countOwned = async (userIds: string[]) => ({
  userLabel: await prisma.userLabel.count({ where: { userId: { in: userIds } } }),
  labelMention: await prisma.labelMention.count({ where: { userId: { in: userIds } } }),
  threadChoice: await prisma.threadChoice.count({ where: { userId: { in: userIds } } }),
  entryReply: await prisma.entryReply.count({ where: { userId: { in: userIds } } }),
  moodEntry: await prisma.moodEntry.count({ where: { userId: { in: userIds } } }),
  userMemoryFact: await prisma.userMemoryFact.count({ where: { userId: { in: userIds } } }),
})

const run = async (): Promise<void> => {
  assertLocalDatabase()
  const mainUser = await createUser('main')
  try {
    await check1(mainUser)
    await check2(mainUser)
    await check3()
    await check4and5(mainUser)
    await check6(mainUser)
    await check7(mainUser)
    await check8(mainUser)
    await check10(await createUser('regressions'))
    await check11(await createUser('write-locks'))
    await check12(await createUser('label-order'))
    await check13(await createUser('erase-entry'), await createUser('erase-other'))
  } finally {
    const before = await countOwned(createdUserIds)
    await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } })
    const after = await countOwned(createdUserIds)
    const remainingUsers = await prisma.user.count({ where: { id: { in: createdUserIds } } })
    const cascadeOk = Object.values(after).every((value) => value === 0) && remainingUsers === 0
    record(
      '9 cascade on user delete',
      cascadeOk && before.userLabel > 0 && before.labelMention > 0 && before.threadChoice > 0 && before.entryReply > 0,
      `before=${JSON.stringify(before)} after=${JSON.stringify(after)} usersRemaining=${remainingUsers}`,
    )
  }
  for (const verdict of verdicts) {
    process.stdout.write(`${verdict.pass ? 'PASS' : 'FAIL'}  ${verdict.check}\n      ${verdict.evidence}\n`)
  }
  process.exitCode = verdicts.every((verdict) => verdict.pass) ? 0 : 1
}

run()
  .catch(async (error) => {
    process.stderr.write(`ABORTED: ${error instanceof Error ? (error.stack ?? error.message) : String(error)}\n`)
    if (createdUserIds.length > 0) await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } })
    process.exitCode = 2
  })
  .finally(() => prisma.$disconnect())
