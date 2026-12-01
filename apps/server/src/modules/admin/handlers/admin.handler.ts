import type { Models } from '@tides/models'
import { GetExplorationUseCase } from '../use-cases/get-exploration.use-case'
import { StatusCodes } from 'http-status-codes'
import type { FastifyHandler } from '../../../core/types/fastify.types'
import { createAdminMemo } from '../adapters/admin-memo'
import { AdminAuthUseCase } from '../use-cases/admin-auth.use-case'
import { GetAiUsageUseCase } from '../use-cases/get-ai-usage.use-case'
import { GetActivityUseCase } from '../use-cases/get-activity.use-case'
import { GetClientsUseCase } from '../use-cases/get-clients.use-case'
import { GetCohortsUseCase } from '../use-cases/get-cohorts.use-case'
import { GetEngagementUseCase } from '../use-cases/get-engagement.use-case'
import { GetFeaturesUseCase } from '../use-cases/get-features.use-case'
import { GetFlagsUseCase } from '../use-cases/get-flags.use-case'
import { GetGrowthUseCase } from '../use-cases/get-growth.use-case'
import { GetMoodUseCase } from '../use-cases/get-mood.use-case'
import { GetOverviewUseCase } from '../use-cases/get-overview.use-case'
import { GetPulseUseCase } from '../use-cases/get-pulse.use-case'
import { GetRetentionUseCase } from '../use-cases/get-retention.use-case'
import { GetUsersUseCase } from '../use-cases/get-users.use-case'
import { GetZodiacUseCase } from '../use-cases/get-zodiac.use-case'
import {
  type AdminExplorationDto,
  type AdminActivityDto,
  type AdminAiUsageDto,
  type AdminAuthDto,
  type AdminClientsDto,
  type AdminCohortsDto,
  type AdminEngagementDto,
  type AdminFeaturesDto,
  type AdminFlagsDto,
  type AdminGrowthDto,
  type AdminMoodDto,
  type AdminOverviewDto,
  type AdminPulseDto,
  type AdminRetentionDto,
  type AdminUsersDto,
  type AdminZodiacDto,
} from '../dtos/admin.dtos'

const pulseMemo = createAdminMemo<Models.AdminPulse>()
const growthMemo = createAdminMemo<Models.AdminGrowth>()
const cohortsMemo = createAdminMemo<Models.AdminCohorts>()
const engagementMemo = createAdminMemo<Models.AdminEngagement>()
const featuresMemo = createAdminMemo<Models.AdminFeatures>()
const clientsMemo = createAdminMemo<Models.AdminClients>()
const aiUsageMemo = createAdminMemo<Models.AdminAiUsage>()

export class AdminHandler {
  exploration: FastifyHandler<typeof AdminExplorationDto> = async (request, reply) => {
    const exploration = await new GetExplorationUseCase().execute(request.query)
    reply.code(StatusCodes.OK).send(exploration)
  }

  auth: FastifyHandler<typeof AdminAuthDto> = async (request, reply) => {
    const result = await new AdminAuthUseCase().execute(request.body)
    reply.code(StatusCodes.OK).send(result)
  }

  overview: FastifyHandler<typeof AdminOverviewDto> = async (_request, reply) => {
    const overview = await new GetOverviewUseCase().execute()
    reply.code(StatusCodes.OK).send(overview)
  }

  retention: FastifyHandler<typeof AdminRetentionDto> = async (_request, reply) => {
    const retention = await new GetRetentionUseCase().execute()
    reply.code(StatusCodes.OK).send(retention)
  }

  mood: FastifyHandler<typeof AdminMoodDto> = async (_request, reply) => {
    const mood = await new GetMoodUseCase().execute()
    reply.code(StatusCodes.OK).send(mood)
  }

  zodiac: FastifyHandler<typeof AdminZodiacDto> = async (_request, reply) => {
    const zodiac = await new GetZodiacUseCase().execute()
    reply.code(StatusCodes.OK).send(zodiac)
  }

  activity: FastifyHandler<typeof AdminActivityDto> = async (_request, reply) => {
    const activity = await new GetActivityUseCase().execute()
    reply.code(StatusCodes.OK).send(activity)
  }

  users: FastifyHandler<typeof AdminUsersDto> = async (request, reply) => {
    const users = await new GetUsersUseCase().execute(request.query)
    reply.code(StatusCodes.OK).send(users)
  }

  pulse: FastifyHandler<typeof AdminPulseDto> = async (_request, reply) => {
    const pulse = await pulseMemo.get('pulse', () => new GetPulseUseCase().execute())
    reply.code(StatusCodes.OK).send(pulse)
  }

  growth: FastifyHandler<typeof AdminGrowthDto> = async (request, reply) => {
    const growth = await growthMemo.get(`range=${request.query.range ?? 'default'}`, () =>
      new GetGrowthUseCase().execute(request.query),
    )
    reply.code(StatusCodes.OK).send(growth)
  }

  cohorts: FastifyHandler<typeof AdminCohortsDto> = async (request, reply) => {
    const cohorts = await cohortsMemo.get(`weeks=${request.query.weeks ?? 'default'}`, () =>
      new GetCohortsUseCase().execute(request.query),
    )
    reply.code(StatusCodes.OK).send(cohorts)
  }

  engagement: FastifyHandler<typeof AdminEngagementDto> = async (request, reply) => {
    const engagement = await engagementMemo.get(`range=${request.query.range ?? 'default'}`, () =>
      new GetEngagementUseCase().execute(request.query),
    )
    reply.code(StatusCodes.OK).send(engagement)
  }

  features: FastifyHandler<typeof AdminFeaturesDto> = async (_request, reply) => {
    const features = await featuresMemo.get('features', () => new GetFeaturesUseCase().execute())
    reply.code(StatusCodes.OK).send(features)
  }

  clients: FastifyHandler<typeof AdminClientsDto> = async (_request, reply) => {
    const clients = await clientsMemo.get('clients', () => new GetClientsUseCase().execute())
    reply.code(StatusCodes.OK).send(clients)
  }

  aiUsage: FastifyHandler<typeof AdminAiUsageDto> = async (request, reply) => {
    const aiUsage = await aiUsageMemo.get(`range=${request.query.range ?? 'default'}`, () =>
      new GetAiUsageUseCase().execute(request.query),
    )
    reply.code(StatusCodes.OK).send(aiUsage)
  }

  flags: FastifyHandler<typeof AdminFlagsDto> = async (_request, reply) => {
    reply.code(StatusCodes.OK).send(new GetFlagsUseCase().execute())
  }
}
