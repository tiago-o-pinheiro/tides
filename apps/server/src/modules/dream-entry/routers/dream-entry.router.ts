import type { FastifyPluginCallback } from 'fastify'
import { authMiddleware } from '../../../services/auth/auth.middleware'
import {
  GetDreamPageDto,
  SetDreamLabelRemovedDto,
  CreateDreamEntryDto,
  GetDreamEntriesDto,
  UpdateDreamEntryDto,
} from '../dtos/dream-entry.dtos'
import { DreamEntryHandler } from '../handlers/dream-entry.handler'

export const dreamEntryRouter: FastifyPluginCallback = (app, _opts, done) => {
  app.addHook('onRequest', authMiddleware)

  const handler = new DreamEntryHandler()
  app.get('/:id/page', { schema: GetDreamPageDto }, handler.getPage)
  app.put('/:id/labels/:labelId', { schema: SetDreamLabelRemovedDto }, handler.setLabelRemoved)
  app.get('', { schema: GetDreamEntriesDto }, handler.getMany)
  app.post('', { schema: CreateDreamEntryDto }, handler.create)
  app.patch('/:id', { schema: UpdateDreamEntryDto }, handler.update)

  done()
}
