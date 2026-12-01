import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import type { FastifyHandler } from '../../../core/types/fastify.types'
import type { TranscribeVoiceDto } from '../dtos/voice.dtos'
import { TranscribeVoiceUseCase } from '../use-cases/transcribe-voice.use-case'

export class VoiceHandler {
  transcribe: FastifyHandler<typeof TranscribeVoiceDto> = async (request, reply) => {
    if (!Buffer.isBuffer(request.body)) {
      throw new DomainError({
        code: 'VOICE_EMPTY',
        message: 'There is no audio to write out.',
        statusCode: StatusCodes.BAD_REQUEST,
      })
    }
    const text = await new TranscribeVoiceUseCase().execute(
      request.user.id,
      {
      audio: request.body,
      contentType: request.headers['content-type'] ?? 'audio/mp4',
      durationMs: request.headers['x-audio-duration-ms'],
      locale: request.query.locale,
      idempotencyKey: request.headers['idempotency-key'] ?? null,
      },
      new Date(),
      request.log,
    )
    reply.code(StatusCodes.OK).send({ text })
  }
}
