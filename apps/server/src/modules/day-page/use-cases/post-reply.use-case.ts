import type { EntryReply } from '@prisma/client'
import type { FastifyBaseLogger } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { Models } from '@tides/models'
import { normalizeLocale, type SupportedLocale } from '@tides/translations'
import { DomainError } from '../../../core/errors/domain-error'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'
import { screenSelfHarm } from '../../../services/ai/moderation-client'
import { readStoredReading } from '../../../services/ai/reading/compose-reading-body'
import { entryLanguageOf } from '../../../services/ai/reading/reading-language'
import { getReply, type GetReplyInput } from '../../../services/ai/reply/get-reply'
import { tryAcquireReplySlot } from '../../../services/ai/reply/reply-slots'
import {
  entryReplyAnswerConfig,
  entryReplyAnswerReaches,
} from '../../../services/day-page/entry-reply-answer-config'
import { UserRepository } from '../../auth/repositories/user.repository'
import { InsightItemRepository } from '../../insights/repositories/insight-item.repository'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { EntryReplyRepository } from '../repositories/entry-reply.repository'
import type { PostReplyInput } from '../schemas/reply.schema'
import { cannedReplyLine } from './_canned-reply-line'
import { buildDayExtras } from './_build-day-extras'
import { canReply } from './_reply-state'
import { answerSecondTurn } from './_second-turn-answer'

const SCREENING_TIMEOUT_MS = 5000

type DailyRow = { title: string; body: string; readingJson: unknown; locale: string }

type ExchangeEntry = { id: string; reflection: string; capturedAt: Date; localDayKey: string | null }

type AnswerExchange = {
  stored: EntryReply
  priorTurns: readonly EntryReply[]
  entry: ExchangeEntry
  email: string | null
  dailyRow: DailyRow | null
  locale: SupportedLocale
  log: FastifyBaseLogger | undefined
  now: Date
}

export type PostReplyResult = { extras: Models.DayExtras; raced: boolean }

const notFound = (): DomainError =>
  new DomainError({ code: 'NOT_FOUND', message: 'Entry not found.', statusCode: StatusCodes.NOT_FOUND })

const replyClosed = (): DomainError =>
  new DomainError({
    code: 'REPLY_CLOSED',
    message: 'This entry takes no further replies.',
    statusCode: StatusCodes.CONFLICT,
  })

export class PostReplyUseCase {
  private readonly moodEntryRepository = new MoodEntryRepository()
  private readonly userRepository = new UserRepository()
  private readonly insightItemRepository = new InsightItemRepository()
  private readonly entryReplyRepository = new EntryReplyRepository()

  execute = async (
    userId: string,
    moodEntryId: string,
    input: PostReplyInput,
    log?: FastifyBaseLogger | undefined,
    now: Date = new Date(),
  ): Promise<PostReplyResult> => {
    const entry = await this.moodEntryRepository.getUnique({
      where: { id: moodEntryId },
      select: { userId: true, reflection: true, safetyFlag: true, capturedAt: true, localDayKey: true },
    })
    if (!entry || entry.userId !== userId) throw notFound()
    const user = await this.userRepository.getUnique({
      where: { id: userId },
      select: { email: true, language: true, aiReflectionsEnabled: true },
    })
    if (!user) throw notFound()

    const replies = await this.entryReplyRepository.listByEntry(moodEntryId)
    const stateOf = (rows: readonly EntryReply[]) => buildDayExtras(moodEntryId, entry, user, rows)

    if (replies.some((reply) => reply.clientTurnId === input.clientTurnId)) {
      return { extras: await stateOf(replies), raced: false }
    }
    if (!canReply(entry, user, replies)) throw replyClosed()

    const flagged =
      (await screenSelfHarm(input.text, AbortSignal.timeout(SCREENING_TIMEOUT_MS), log)) === true
    const dailyRow = await this.dailyRowOf(moodEntryId)
    const locale = this.exchangeLocale(replies, entry.reflection, dailyRow?.locale, user.language)
    const turn = replies.length + 1

    let stored: EntryReply
    try {
      stored = await this.entryReplyRepository.insert({
        userId,
        moodEntryId,
        turn,
        clientTurnId: input.clientTurnId,
        text: input.text,
        safetyFlag: flagged,
        locale,
      })
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error
      const current = await this.entryReplyRepository.listByEntry(moodEntryId)
      return { extras: await stateOf(current), raced: true }
    }

    if (!flagged) {
      const answer = await this.answerFor({
        stored,
        priorTurns: replies,
        entry: { ...entry, id: moodEntryId },
        email: user.email,
        dailyRow,
        locale,
        log,
        now,
      })
      await this.entryReplyRepository.setAnswer(stored.id, answer.text, answer.source, now)
    }

    return { extras: await stateOf(await this.entryReplyRepository.listByEntry(moodEntryId)), raced: false }
  }

  private answerFor = async (exchange: AnswerExchange): Promise<{ text: string; source: 'ai' | 'canned' }> => {
    const { stored, locale } = exchange
    const canned = { text: cannedReplyLine(stored.turn, locale, stored.id), source: 'canned' } as const
    const wantsSecondTurnAnswer =
      stored.turn >= 2 && entryReplyAnswerReaches(entryReplyAnswerConfig.mode(), exchange.email)
    if (stored.turn >= 2 && !wantsSecondTurnAnswer) return canned
    const release = tryAcquireReplySlot()
    if (release === null) return canned
    try {
      const generated = wantsSecondTurnAnswer ? await this.secondTurnAnswer(exchange) : await this.firstTurnAnswer(exchange)
      return generated === null ? canned : { text: generated, source: 'ai' }
    } finally {
      release()
    }
  }

  private firstTurnAnswer = (exchange: AnswerExchange): Promise<string | null> =>
    getReply(
      {
        locale: exchange.locale,
        entryLanguage: exchange.locale,
        entry: exchange.entry.reflection,
        reading: this.readingOf(exchange.dailyRow),
        replyNow: exchange.stored.text,
      } satisfies GetReplyInput,
      exchange.log,
    )

  private secondTurnAnswer = (exchange: AnswerExchange): Promise<string | null> => {
    const turnOne = exchange.priorTurns.find((reply) => reply.turn === 1)
    if (!turnOne) return Promise.resolve(null)
    return answerSecondTurn({
      userId: exchange.stored.userId,
      entry: exchange.entry,
      reading: { title: exchange.dailyRow?.title ?? '', ...this.readingOf(exchange.dailyRow) },
      turnOne,
      turnTwoText: exchange.stored.text,
      locale: exchange.locale,
      now: exchange.now,
      log: exchange.log,
    })
  }

  private exchangeLocale = (
    replies: readonly EntryReply[],
    entryText: string,
    readingLocale: string | undefined,
    settingLanguage: string,
  ): SupportedLocale => {
    const firstTurn = replies[0]
    if (firstTurn) return normalizeLocale(firstTurn.locale)
    return (
      entryLanguageOf(entryText) ??
      (readingLocale === undefined ? normalizeLocale(settingLanguage) : normalizeLocale(readingLocale))
    )
  }

  private dailyRowOf = (moodEntryId: string): Promise<DailyRow | null> =>
    this.insightItemRepository.getOne({
      where: { moodEntryId, cadence: 'daily' },
      orderBy: { createdAt: 'desc' },
      select: { title: true, body: true, readingJson: true, locale: true },
    })

  private readingOf = (row: DailyRow | null): GetReplyInput['reading'] => {
    if (!row) return { paragraphs: [], question: null }
    const reading = readStoredReading(row.readingJson)
    return reading
      ? { paragraphs: reading.paragraphs, question: reading.question }
      : { paragraphs: [row.body], question: null }
  }
}
