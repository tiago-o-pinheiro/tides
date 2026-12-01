import cors from '@fastify/cors'
import type { FastifyInstance } from 'fastify'
import { adminWebOrigins } from '../../services/auth/config'

export const registerCors = async (app: FastifyInstance): Promise<void> => {
  const allowed = adminWebOrigins()
  await (app as FastifyInstance).register(cors, {
    origin: allowed.length === 0 ? false : allowed,
  })
}
