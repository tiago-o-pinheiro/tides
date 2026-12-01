import { StatusCodes } from 'http-status-codes'
import type { FastifyHandler } from '../../../core/types/fastify.types'
import type {
  DeleteAwarenessDto,
  GetAwarenessViewDto,
  PostAwarenessClaimDto,
  PostAwarenessConsentDto,
} from '../dtos/awareness.dtos'
import { EraseAwarenessUseCase } from '../use-cases/erase-awareness.use-case'
import { GetAwarenessViewUseCase } from '../use-cases/get-awareness-view.use-case'
import { PostAwarenessClaimUseCase } from '../use-cases/post-awareness-claim.use-case'
import { RecordAwarenessConsentUseCase } from '../use-cases/record-awareness-consent.use-case'

export class AwarenessHandler {
  getView: FastifyHandler<typeof GetAwarenessViewDto> = async (request, reply) => {
    const view = await new GetAwarenessViewUseCase().execute(request.user.id, request.query.localDay, request.log)
    reply.code(StatusCodes.OK).send(view)
  }

  postClaim: FastifyHandler<typeof PostAwarenessClaimDto> = async (request, reply) => {
    const view = await new PostAwarenessClaimUseCase().execute(request.user.id, request.body, request.query.localDay)
    reply.code(StatusCodes.OK).send(view)
  }

  postConsent: FastifyHandler<typeof PostAwarenessConsentDto> = async (request, reply) => {
    const view = await new RecordAwarenessConsentUseCase().execute(request.user.id, request.body)
    reply.code(StatusCodes.OK).send(view)
  }

  erase: FastifyHandler<typeof DeleteAwarenessDto> = async (request, reply) => {
    const view = await new EraseAwarenessUseCase().execute(request.user.id)
    reply.code(StatusCodes.OK).send(view)
  }
}
