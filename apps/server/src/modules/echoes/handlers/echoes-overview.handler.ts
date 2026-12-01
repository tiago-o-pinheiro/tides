import { Value } from '@sinclair/typebox/value'
import { Models } from '@tides/models'
import type { FastifyHandler } from '../../../core/types/fastify.types'
import type { GetEchoesOverviewDto } from '../schemas/echoes-overview.schema'
import { GetEchoesOverviewUseCase } from '../use-cases/get-echoes-overview.use-case'

export class EchoesOverviewHandler {
  get: FastifyHandler<typeof GetEchoesOverviewDto> = async (request, reply) => {
    const overview = await new GetEchoesOverviewUseCase().execute(request.user.id)
    reply.code(200).send(Value.Encode(Models.EchoesOverview, overview))
  }
}
