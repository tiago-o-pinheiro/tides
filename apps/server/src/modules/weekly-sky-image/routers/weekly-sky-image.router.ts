import type { FastifyPluginCallback } from 'fastify'
import { GetWeeklySkyImageDto } from '../dtos/weekly-sky-image.dtos'
import { WeeklySkyImageHandler } from '../handlers/weekly-sky-image.handler'

export const weeklySkyImageRouter: FastifyPluginCallback = (app, _opts, done) => {
  const handler = new WeeklySkyImageHandler()
  app.get('/:weekKey', { schema: GetWeeklySkyImageDto }, handler.get)
  done()
}
