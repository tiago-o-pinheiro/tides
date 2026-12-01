import { StatusCodes } from 'http-status-codes'
import type { FastifyHandler } from '../../../core/types/fastify.types'
import type { GetWeeklySkyImageDto } from '../dtos/weekly-sky-image.dtos'
import { GetWeeklySkyImageUseCase } from '../use-cases/get-weekly-sky-image.use-case'

const IMMUTABLE_CACHE_CONTROL = 'public, max-age=31536000, immutable'
const PRIVATE_CACHE_CONTROL = 'private, no-store'
const ABSENCE_CACHE_CONTROL = 'public, max-age=300'

export class WeeklySkyImageHandler {
  get: FastifyHandler<typeof GetWeeklySkyImageDto> = async (request, reply) => {
    const result = await new GetWeeklySkyImageUseCase().execute({
      weekKey: request.params.weekKey,
      authorization: request.headers.authorization,
      ifNoneMatch: request.headers['if-none-match'],
    })
    if (result.kind === 'not-found') {
      reply
        .code(StatusCodes.NOT_FOUND)
        .header('Cache-Control', ABSENCE_CACHE_CONTROL)
        .header('Vary', 'Authorization')
        .send()
      return
    }
    const cacheControl = result.isPrivate ? PRIVATE_CACHE_CONTROL : IMMUTABLE_CACHE_CONTROL
    if (result.kind === 'not-modified') {
      reply
        .code(StatusCodes.NOT_MODIFIED)
        .header('ETag', result.etag)
        .header('Cache-Control', cacheControl)
        .send()
      return
    }
    reply
      .code(StatusCodes.OK)
      .header('ETag', result.payload.etag)
      .header('Cache-Control', cacheControl)
      .header('Content-Type', result.payload.contentType)
      .header('Content-Length', result.payload.bytes.length)
      .send(result.payload.bytes)
  }
}
