import type { FastifyBaseLogger } from 'fastify'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'
import { type TransactionClient } from '../../../core/entity-repository/entity.repository'
import { UserRepository } from '../../auth/repositories/user.repository'
import { enqueueMemoryBackfill } from '../../../services/memory-backfill/memory-backfill'
import { SubscriptionAuditRepository } from '../repositories/subscription-audit.repository'
import { type RevenueCatEvent } from '../schemas/billing.schema'

type EntitlementDecision = 'activate' | 'deactivate' | 'record_only' | 'ignored'

type EntitlementOutcome = { decision: EntitlementDecision; status: string }

// EXPIRATION is the only downgrade signal. CANCELLATION (auto-renew off) and
// BILLING_ISSUE (grace/retry) keep access until the entitlement actually
// expires, so they record status without flipping `isPremium`. A trial arrives
// as INITIAL_PURCHASE with `period_type: "trial"` and is an active entitlement.
// TRANSFER is handled separately: it carries transferred_from/transferred_to
// arrays instead of a single app_user_id.
export const decideEntitlement = (rawEventType: string): EntitlementOutcome => {
  switch (rawEventType) {
    case 'INITIAL_PURCHASE':
    case 'RENEWAL':
    case 'PRODUCT_CHANGE':
    case 'UNCANCELLATION':
      return { decision: 'activate', status: 'active' }
    case 'EXPIRATION':
      return { decision: 'deactivate', status: 'expired' }
    case 'CANCELLATION':
      return { decision: 'record_only', status: 'cancelled' }
    case 'BILLING_ISSUE':
      return { decision: 'record_only', status: 'billing_issue' }
    default:
      return { decision: 'ignored', status: 'unknown' }
  }
}

const eventInstantOf = (event: RevenueCatEvent): Date | null =>
  typeof event.event_timestamp_ms === 'number'
    ? new Date(event.event_timestamp_ms)
    : null

type FlipInput = {
  userId: string
  event: RevenueCatEvent
  eventId: string
  decision: EntitlementDecision
  status: string
  log?: FastifyBaseLogger | undefined
}

export class ProcessRevenueCatWebhookUseCase {
  private readonly userRepository = new UserRepository()
  private readonly subscriptionAuditRepository = new SubscriptionAuditRepository()

  execute = async (event: RevenueCatEvent, log?: FastifyBaseLogger): Promise<void> => {
    if (event.type === 'TRANSFER') {
      await this.processTransfer(event, log)
      return
    }

    const appUserId = event.app_user_id
    if (typeof appUserId !== 'string' || appUserId.length === 0) {
      log?.warn(
        `[billing:webhook] ${event.type} event ${event.id} carries no app_user_id; skipping`,
      )
      return
    }

    const user = await this.userRepository.getUnique({
      where: { id: appUserId },
      select: { id: true },
    })
    if (!user) return

    const alreadyProcessed = await this.subscriptionAuditRepository.getUnique({
      where: { eventId: event.id },
      select: { id: true },
    })
    if (alreadyProcessed) return

    const { decision, status } = decideEntitlement(event.type)
    const { flipped } = await this.applyEntitlementFlip({
      userId: user.id,
      event,
      eventId: event.id,
      decision,
      status,
      log,
    })
    // G2/G6: fire-and-forget, after the transaction resolves, only when the
    // flip actually happened (activate, not superseded by a newer event) --
    // covers INITIAL_PURCHASE (incl. store trials), RENEWAL, PRODUCT_CHANGE,
    // UNCANCELLATION. Never awaited.
    if (flipped) void enqueueMemoryBackfill(user.id, 'conversion', log)
  }

  private processTransfer = async (
    event: RevenueCatEvent,
    log?: FastifyBaseLogger,
  ): Promise<void> => {
    const losers = Array.isArray(event.transferred_from) ? event.transferred_from : []
    const gainers = Array.isArray(event.transferred_to) ? event.transferred_to : []

    for (const appUserId of losers) {
      await this.applyTransferSide(event, appUserId, 'from', log)
    }
    for (const appUserId of gainers) {
      await this.applyTransferSide(event, appUserId, 'to', log)
    }
  }

  private applyTransferSide = async (
    event: RevenueCatEvent,
    appUserId: string,
    direction: 'from' | 'to',
    log?: FastifyBaseLogger,
  ): Promise<void> => {
    const user = await this.userRepository.getUnique({
      where: { id: appUserId },
      select: { id: true },
    })
    if (!user) {
      log?.warn(
        `[billing:webhook] TRANSFER event ${event.id} references unknown transferred_${direction} user ${appUserId}; skipping that side`,
      )
      return
    }

    const eventId = `${event.id}:${direction}:${appUserId}`
    const alreadyProcessed = await this.subscriptionAuditRepository.getUnique({
      where: { eventId },
      select: { id: true },
    })
    if (alreadyProcessed) return

    const { flipped } = await this.applyEntitlementFlip({
      userId: user.id,
      event,
      eventId,
      decision: direction === 'to' ? 'activate' : 'deactivate',
      status: direction === 'to' ? 'transfer_in' : 'transfer_out',
      log,
    })
    // G2: TRANSFER-in is a conversion source too; TRANSFER-out (deactivate)
    // never is.
    if (flipped) void enqueueMemoryBackfill(user.id, 'conversion', log)
  }

  private applyEntitlementFlip = async (input: FlipInput): Promise<{ flipped: boolean }> => {
    const { userId, event, eventId, decision, status, log } = input

    const eventAt = eventInstantOf(event)
    const flips = decision === 'activate' || decision === 'deactivate'
    let flipped = false

    await this.userRepository.transaction(async (tx) => {
      if (flips) {
        await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`
      }

      const superseded =
        flips && eventAt !== null && (await this.hasNewerProcessedFlip(userId, eventAt, tx))

      if (superseded) {
        log?.warn(
          `[billing:webhook] ${event.type} event ${eventId} for user ${userId} predates an already-processed entitlement event; recording without flipping`,
        )
      } else if (decision === 'activate') {
        await this.userRepository.update(
          {
            where: { id: userId },
            data: { isPremium: true },
          },
          tx,
        )
        flipped = true
      } else if (decision === 'deactivate') {
        await this.userRepository.update(
          {
            where: { id: userId },
            data: { isPremium: false },
          },
          tx,
        )
      }

      try {
        await this.subscriptionAuditRepository.create(
          {
            data: {
              user: { connect: { id: userId } },
              eventId,
              eventType: decision,
              rawEventType: event.type,
              productId: event.product_id ?? '',
              status: superseded ? 'superseded' : status,
              store: event.store ?? '',
              periodType: event.period_type ?? null,
              expiresAt:
                typeof event.expiration_at_ms === 'number'
                  ? new Date(event.expiration_at_ms)
                  : null,
              eventAt,
            },
          },
          tx,
        )
      } catch (error) {
        if (isUniqueConstraintError(error)) return
        throw error
      }
    })

    return { flipped }
  }

  private hasNewerProcessedFlip = async (
    userId: string,
    eventAt: Date,
    tx: TransactionClient,
  ): Promise<boolean> => {
    const newer = await this.subscriptionAuditRepository.getOne(
      {
        where: {
          userId,
          eventType: { in: ['activate', 'deactivate'] },
          eventAt: { gt: eventAt },
        },
        select: { id: true },
      },
      tx,
    )
    return newer !== null
  }
}
