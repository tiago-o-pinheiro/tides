import { Models } from '@tides/models'
import { Value } from '@sinclair/typebox/value'
import { LabelParams } from '../schemas/day-extras.schema'
import { LabelSourcesQuery, GetLabelSourcesUseCase } from '../use-cases/get-label-sources.use-case'
import type { FastifyPluginCallback } from 'fastify'
import { authMiddleware } from '../../../services/auth/auth.middleware'
import { GetLabelPageDto } from '../dtos/day-extras.dtos'
import { DayExtrasHandler } from '../handlers/day-extras.handler'

export const labelsRouter: FastifyPluginCallback = (app, _opts, done) => {
  app.addHook('onRequest', authMiddleware)
  app.get(
    '/:labelId/sources',
    {
      schema: {
        params: LabelParams,
        querystring: LabelSourcesQuery,
        response: { 200: Models.LabelSources },
      },
    },
    async (request, reply) => {
      const { labelId } = Value.Decode(LabelParams, request.params)
      const query = Value.Decode(LabelSourcesQuery, request.query)
      reply.send(await new GetLabelSourcesUseCase().execute(request.user.id, labelId, query))
    },
  )
  app.get('/:labelId/entries', { schema: GetLabelPageDto }, new DayExtrasHandler().getLabelPage)
  done()
}
