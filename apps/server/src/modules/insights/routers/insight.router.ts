import type { FastifyPluginCallback } from 'fastify'
import { authMiddleware } from '../../../services/auth/auth.middleware'
import {
  GetActiveInsightsDto,
  GetCurrentInsightDto,
  GetGlimpseDto,
  GetInsightByMoodEntryDto,
  GetMemoryThreadDto,
  GetNatalStoryDto,
  PostHoroscopeDto,
  RecordGlimpseDto,
  RegenerateInsightDto,
} from '../dtos/insight.dtos'
import { InsightHandler } from '../handlers/insight.handler'

export const insightRouter: FastifyPluginCallback = (app, _opts, done) => {
  app.addHook('onRequest', authMiddleware)

  const handler = new InsightHandler()
  app.get('/active', { schema: GetActiveInsightsDto }, handler.getActive)
  app.get('/current', { schema: GetCurrentInsightDto }, handler.getCurrent)
  app.post('/horoscope', { schema: PostHoroscopeDto }, handler.postHoroscope)
  app.get('/natal-story', { schema: GetNatalStoryDto }, handler.getNatalStory)
  app.get('/memory-thread', { schema: GetMemoryThreadDto }, handler.getMemoryThread)
  app.get('/glimpse', { schema: GetGlimpseDto }, handler.getGlimpse)
  app.post('/glimpse/shown', { schema: RecordGlimpseDto }, handler.recordGlimpse)
  app.get('', { schema: GetInsightByMoodEntryDto }, handler.getByMoodEntry)

  if (process.env.NODE_ENV !== 'production') {
    app.post('/regenerate', { schema: RegenerateInsightDto }, handler.regenerate)
  }

  done()
}
