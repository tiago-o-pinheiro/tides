import type { FastifyBaseLogger } from 'fastify'
import { keepsStoredDream } from './_legacy-dream'
import { screenDream } from './_screen-dream'
import { dispatchDreamMemory } from './dispatch-dream-memory'
import { Value } from '@sinclair/typebox/value'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { resolveDayRange, type DayRangeInput } from '../../mood-entry/use-cases/_resolve-day-range'
import { DreamEntryRepository } from '../repositories/dream-entry.repository'
import { DreamEntry, UpdateDreamEntryInput } from '../schemas/dream-entry.schema'
import { encodeDreamEntry } from './_encode-dream-entry'
import { assertDreamTextWritten } from './_assert-dream-text-written'

const CLOCK_SKEW_TOLERANCE_MS = 5 * 60 * 1000

export class UpdateDreamEntryUseCase {
  private readonly dreamEntryRepository = new DreamEntryRepository()

  execute = async (
    userId: string,
    dreamId: string,
    payload: UpdateDreamEntryInput,
    range?: DayRangeInput,
    log?: FastifyBaseLogger,
    clientSendsUntruncatedDream = false,
  ): Promise<DreamEntry> => {
    const decoded = Value.Decode(UpdateDreamEntryInput, payload)
    if (
      decoded.moodSlot === undefined &&
      decoded.descriptor === undefined &&
      decoded.text === undefined
    ) {
      throw new DomainError({
        code: 'EMPTY_UPDATE',
        message: 'No fields provided to update.',
        statusCode: StatusCodes.BAD_REQUEST,
      })
    }
    if (decoded.text !== undefined) assertDreamTextWritten(decoded.text)

    const existing = await this.dreamEntryRepository.getUnique({ where: { id: dreamId } })
    if (!existing || existing.userId !== userId) {
      throw new DomainError({
        code: 'NOT_FOUND',
        message: 'Dream not found.',
        statusCode: StatusCodes.NOT_FOUND,
      })
    }

    const { start, end } = resolveDayRange(range)
    const now = Date.now()
    const windowContainsNow =
      now >= start.getTime() - CLOCK_SKEW_TOLERANCE_MS &&
      now < end.getTime() + CLOCK_SKEW_TOLERANCE_MS
    const dreamInWindow = existing.capturedAt >= start && existing.capturedAt < end
    if (!windowContainsNow || !dreamInWindow) {
      throw new DomainError({
        code: 'PAST_ENTRY_LOCKED',
        message: 'Past dreams cannot be edited.',
        statusCode: StatusCodes.FORBIDDEN,
      })
    }

    const text =
      decoded.text !== undefined &&
      !keepsStoredDream({
        stored: existing.text,
        incoming: decoded.text,
        clientSendsUntruncatedDream,
      })
        ? decoded.text
        : undefined
    const changed = text !== undefined && text !== existing.text
    const screen = changed ? await screenDream(userId, text, log) : null
    const data = {
      ...(decoded.moodSlot !== undefined ? { moodSlot: decoded.moodSlot } : {}),
      ...(decoded.descriptor !== undefined ? { descriptor: decoded.descriptor } : {}),
      ...(text !== undefined ? { text } : {}),
    }
    const row = changed
      ? await this.dreamEntryRepository.saveTextEdit(userId, existing, data, screen)
      : await this.dreamEntryRepository.update({ where: { id: dreamId, userId }, data })
    if (screen && row.safetyFlag !== true) dispatchDreamMemory(userId, row.id, screen.textHash, log)
    return Value.Encode(DreamEntry, {
      ...encodeDreamEntry(row),
      ...(row.safetyFlag === true ? { support: true } : {}),
    })
  }
}
