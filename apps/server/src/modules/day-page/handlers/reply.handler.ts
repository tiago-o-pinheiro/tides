import { StatusCodes } from 'http-status-codes'
import type { FastifyHandler } from '../../../core/types/fastify.types'
import type { PostReplyDto } from '../dtos/reply.dtos'
import { PostReplyUseCase } from '../use-cases/post-reply.use-case'

export class ReplyHandler {
  post: FastifyHandler<typeof PostReplyDto> = async (request, reply) => {
    const { extras, raced } = await new PostReplyUseCase().execute(
      request.user.id,
      request.params.id,
      request.body,
      request.log,
    )
    reply.code(raced ? StatusCodes.CONFLICT : StatusCodes.OK).send(extras)
  }
}
