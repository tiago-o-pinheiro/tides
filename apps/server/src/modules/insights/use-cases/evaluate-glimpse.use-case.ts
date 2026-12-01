import { Value } from '@sinclair/typebox/value'
import { Models } from '@tides/models'
import { effectiveAstrologyEnabled } from '@tides/astro'
import { GLIMPSE_COOLDOWN_DAYS, tidesPlusConfig } from '../../../services/tides-plus/config'
import { effectiveIsPremium, PREMIUM_SELECT } from '../../../services/tides-plus/effective-premium'
import { UserRepository } from '../../auth/repositories/user.repository'
import { GlimpseEventRepository } from '../repositories/glimpse-event.repository'
import {
  ComputeCurrentInsightsUseCase,
  activeHasNatalDepth,
} from './compute-current-insights.use-case'

const emptyResult = (surface: Models.GlimpseSurface): Models.GlimpseResult => ({
  surface,
  eligible: false,
  items: [],
})

export class EvaluateGlimpseUseCase {
  private readonly userRepository = new UserRepository()
  private readonly glimpseRepository = new GlimpseEventRepository()
  private readonly compute = new ComputeCurrentInsightsUseCase()

  execute = async (
    userId: string,
    surface: Models.GlimpseSurface,
    requestedLocale?: string,
    astrologyCapable = true,
  ): Promise<Models.GlimpseResult> => {
    if (surface === 'horoscope' && !astrologyCapable) return emptyResult(surface)

    if (!tidesPlusConfig.glimpseEnabled()) return emptyResult(surface)

    const user = await this.userRepository.getUnique({
      where: { id: userId },
      select: {
        ...PREMIUM_SELECT,
        astrologyEnabled: true,
        birthDate: true,
        birthTime: true,
        birthPlace: true,
        birthPlaceLat: true,
        birthPlaceLng: true,
      },
    })
    if (!user || effectiveIsPremium(user)) return emptyResult(surface)
    if (surface === 'horoscope' && !effectiveAstrologyEnabled(user)) return emptyResult(surface)

    const cooldownStart = new Date(
      Date.now() - GLIMPSE_COOLDOWN_DAYS * 24 * 60 * 60 * 1000,
    )
    const recent = await this.glimpseRepository.getOne({
      where: { userId, surface, shownAt: { gte: cooldownStart } },
      orderBy: { shownAt: 'desc' },
    })
    if (recent) return emptyResult(surface)

    if (surface !== 'horoscope') return emptyResult(surface)

    const { items, active } = await this.compute.computeTransient(
      userId,
      requestedLocale,
      'full',
    )
    if (!activeHasNatalDepth(active)) return emptyResult(surface)

    await this.glimpseRepository.create({
      data: {
        surface,
        user: { connect: { id: userId } },
      },
    })

    return Value.Encode(Models.GlimpseResult, {
      surface,
      eligible: true,
      items,
    })
  }
}
