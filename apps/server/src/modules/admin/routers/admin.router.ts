import type { FastifyPluginCallback } from 'fastify'
import { adminAuthMiddleware } from '../../../services/auth/admin.middleware'
import { AdminHandler } from '../handlers/admin.handler'
import {
  AdminExplorationDto,
  AdminActivityDto,
  AdminAiUsageDto,
  AdminAuthDto,
  AdminClientsDto,
  AdminCohortsDto,
  AdminEngagementDto,
  AdminFeaturesDto,
  AdminFlagsDto,
  AdminGrowthDto,
  AdminMoodDto,
  AdminOverviewDto,
  AdminPulseDto,
  AdminRetentionDto,
  AdminUsersDto,
  AdminZodiacDto,
} from '../dtos/admin.dtos'

const PUBLIC_AUTH_RATE_LIMIT = { max: 10, timeWindow: '1 minute' } as const

export const adminRouter: FastifyPluginCallback = (app, _opts, done) => {
  const handler = new AdminHandler()

  app.post(
    '/auth/google',
    { schema: AdminAuthDto, config: { rateLimit: PUBLIC_AUTH_RATE_LIMIT } },
    handler.auth,
  )

  app.register((scoped, _scopedOpts, scopedDone) => {
    scoped.addHook('onRequest', adminAuthMiddleware)

    scoped.get('/exploration', { schema: AdminExplorationDto }, handler.exploration)
    scoped.get('/overview', { schema: AdminOverviewDto }, handler.overview)
    scoped.get('/retention', { schema: AdminRetentionDto }, handler.retention)
    scoped.get('/mood', { schema: AdminMoodDto }, handler.mood)
    scoped.get('/zodiac', { schema: AdminZodiacDto }, handler.zodiac)
    scoped.get('/activity', { schema: AdminActivityDto }, handler.activity)
    scoped.get('/users', { schema: AdminUsersDto }, handler.users)
    scoped.get('/pulse', { schema: AdminPulseDto }, handler.pulse)
    scoped.get('/growth', { schema: AdminGrowthDto }, handler.growth)
    scoped.get('/cohorts', { schema: AdminCohortsDto }, handler.cohorts)
    scoped.get('/engagement', { schema: AdminEngagementDto }, handler.engagement)
    scoped.get('/features', { schema: AdminFeaturesDto }, handler.features)
    scoped.get('/clients', { schema: AdminClientsDto }, handler.clients)
    scoped.get('/ai-usage', { schema: AdminAiUsageDto }, handler.aiUsage)
    scoped.get('/flags', { schema: AdminFlagsDto }, handler.flags)

    scopedDone()
  })

  done()
}
