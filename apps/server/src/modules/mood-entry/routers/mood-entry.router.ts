import type { FastifyPluginCallback } from 'fastify'
import { authMiddleware } from '../../../services/auth/auth.middleware'
import {
  CreateMoodEntryDto,
  GetAffectFieldDto,
  GetAnniversaryCandidatesDto,
  GetMoodEntriesDto,
  GetMoodEntryDto,
  GetTodayMoodEntryDto,
  UpdateMoodEntryDto,
} from '../dtos/mood-entry.dtos'
import { MoodEntryHandler } from '../handlers/mood-entry.handler'

export const moodEntryRouter: FastifyPluginCallback = (app, _opts, done) => {
  app.addHook('onRequest', authMiddleware)

  const handler = new MoodEntryHandler()
  app.get('/today', { schema: GetTodayMoodEntryDto }, handler.getToday)
  app.get('/field', { schema: GetAffectFieldDto }, handler.getField)
  app.get(
    '/anniversaries',
    { schema: GetAnniversaryCandidatesDto },
    handler.getAnniversaryCandidates,
  )
  app.get('', { schema: GetMoodEntriesDto }, handler.getMany)
  app.get('/:id', { schema: GetMoodEntryDto }, handler.getOne)
  app.post('', { schema: CreateMoodEntryDto }, handler.create)
  app.patch('/:id', { schema: UpdateMoodEntryDto }, handler.update)

  done()
}
