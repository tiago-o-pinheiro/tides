import { Models } from '@tides/models'
import { GLIMPSE_COOLDOWN_DAYS, tidesPlusConfig } from '../../../services/tides-plus/config'
import { GlimpseEventRepository } from '../repositories/glimpse-event.repository'

export class RecordGlimpseShownUseCase {
  private readonly glimpseRepository = new GlimpseEventRepository()

  execute = async (
    userId: string,
    surface: Models.GlimpseSurface,
    items?: Models.GlimpseShownItem[],
  ): Promise<void> => {
    if (!tidesPlusConfig.glimpseEnabled()) return

    if (items === undefined || items.length === 0) {
      await this.glimpseRepository.create({
        data: {
          surface,
          user: { connect: { id: userId } },
        },
      })
      return
    }

    const cooldownStart = new Date(
      Date.now() - GLIMPSE_COOLDOWN_DAYS * 24 * 60 * 60 * 1000,
    )
    const provisional = await this.glimpseRepository.getOne({
      where: { userId, surface, shownAt: { gte: cooldownStart } },
      orderBy: { shownAt: 'desc' },
    })
    if (provisional && provisional.shownItemsJson === null) {
      await this.glimpseRepository.update({
        where: { id: provisional.id },
        data: { shownItemsJson: items },
      })
      return
    }

    await this.glimpseRepository.create({
      data: {
        surface,
        shownItemsJson: items,
        user: { connect: { id: userId } },
      },
    })
  }
}
