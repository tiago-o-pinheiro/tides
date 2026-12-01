import type { FastifyBaseLogger } from 'fastify'
import { screenDream, dreamScreenFields } from './_screen-dream'
import { dreamMemoryUser } from './_dream-memory-gates'
import { dispatchDreamMemory } from './dispatch-dream-memory'
import { Value } from '@sinclair/typebox/value'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { isUniqueConstraintError, isPrismaKnownError } from '../../../core/errors/prisma-error'
import {
  assertCreateWindowBounds,
  dayKeyFromRange,
  resolveDayRange,
  type DayRangeInput,
} from '../../mood-entry/use-cases/_resolve-day-range'
import { DreamEntryRepository } from '../repositories/dream-entry.repository'
import { CreateDreamEntryInput, DreamEntry } from '../schemas/dream-entry.schema'
import { encodeDreamEntry } from './_encode-dream-entry'
import { assertDreamTextWritten } from './_assert-dream-text-written'

const dreamAlreadyExists = (): DomainError =>
  new DomainError({
    code: 'DREAM_ALREADY_EXISTS',
    message: "Today's dream already exists.",
    statusCode: StatusCodes.CONFLICT,
  })

export class CreateDreamEntryUseCase {
  private readonly dreamEntryRepository = new DreamEntryRepository()

  execute = async (
    userId: string,
    payload: CreateDreamEntryInput,
    range?: DayRangeInput,
    log?: FastifyBaseLogger,
  ): Promise<DreamEntry> => {
    const decoded = Value.Decode(CreateDreamEntryInput, payload)
    assertDreamTextWritten(decoded.text)

    const dayRange = resolveDayRange(range)
    const capturedAt = new Date(decoded.capturedAt)
    assertCreateWindowBounds(dayRange, capturedAt)
    const localDayKey = dayKeyFromRange(dayRange)

    const existing = await this.dreamEntryRepository.getUnique({
      where: { userId_localDayKey: { userId, localDayKey } },
    })
    if (existing) throw dreamAlreadyExists()

    const screen = await screenDream(userId, decoded.text, log)
    const eligible = screen !== null && (await dreamMemoryUser(userId)) !== null
    try {
      const row = await this.dreamEntryRepository.create({
        data: {
          ...(eligible ? dreamScreenFields(screen) : {}),
          localDayKey,
          capturedAt,
          moodSlot: decoded.moodSlot,
          descriptor: decoded.descriptor,
          text: decoded.text,
          user: { connect: { id: userId } },
        },
      })
      if (eligible && row.safetyFlag !== true && screen)
        dispatchDreamMemory(userId, row.id, screen.textHash, log)
      return Value.Encode(DreamEntry, {
        ...encodeDreamEntry(row),
        ...(row.safetyFlag === true ? { support: true } : {}),
      })
    } catch (error) {
      if (isUniqueConstraintError(error)) throw dreamAlreadyExists()
      if (isPrismaKnownError(error, 'P2003') || isPrismaKnownError(error, 'P2025'))
        throw new DomainError({ code: 'NOT_FOUND', message: 'Account not found.', statusCode: 404 })
      throw error
    }
  }
}
