import { buildServer } from './server/server'
import { runSafetyFlagBackfillIfPending } from './scripts/backfill-safety-flags-runner'
import { logAiSettings } from './services/ai/ai-settings-boot-check'
import { logAppleRevocationStatus } from './services/auth/apple-revocation-boot-check'
import { getPoolConfig, prisma } from './services/db/prisma'
import { startTermsDeclineSweep } from './services/terms-decline-sweep/terms-decline-sweep'
import { startEmailAuthSweep } from './services/email-auth-sweep/email-auth-sweep'
import { startEventLoopLagSampler } from './services/eventloop-lag/eventloop-lag'
import { startMemoryBackfill } from './services/memory-backfill/memory-backfill'
import { startMetricsSnapshot } from './services/metrics-snapshot/metrics-snapshot'
import { startSessionSweep } from './services/session-sweep/session-sweep'
import { closeVoiceAdmissions, drainVoiceSettlements } from './services/voice/pending-settlements'
import { startVoiceUsageSweep } from './services/voice/voice-usage-sweep'
import { startWeeklySweep } from './services/weekly-sweep/weekly-sweep'
import { startWeeklySkyImageSweep } from './services/weekly-sky-image/weekly-sky-image-sweep'

const PORT = Number(process.env.PORT ?? 8472)
const HOST = process.env.HOST ?? '0.0.0.0'

const start = async () => {
  const app = await buildServer()

  app.log.info(getPoolConfig(), 'Prisma connection pool configuration')

  logAppleRevocationStatus(app.log)
  logAiSettings(app.log)

  const shutdown = async (signal: string) => {
    app.log.info({ signal }, 'Shutting down')
    closeVoiceAdmissions()
    try {
      await app.close()
      await drainVoiceSettlements()
      await prisma.$disconnect()
      process.exit(0)
    } catch (error) {
      app.log.error({ err: error }, 'Error during shutdown')
      process.exit(1)
    }
  }

  process.on('SIGINT', () => {
    void shutdown('SIGINT')
  })
  process.on('SIGTERM', () => {
    void shutdown('SIGTERM')
  })

  try {
    await app.listen({ port: PORT, host: HOST })
    app.log.info(`Tides server listening on http://${HOST}:${PORT}`)
    startSessionSweep(app.log)
    startMetricsSnapshot(app.log)
    startEmailAuthSweep(app.log)
    startTermsDeclineSweep(app.log)
    startWeeklySweep(app.log)
    startWeeklySkyImageSweep(app.log)
    startVoiceUsageSweep(app.log)
    startMemoryBackfill(app.log)
    startEventLoopLagSampler(app.log)
    void runSafetyFlagBackfillIfPending({ log: app.log }).catch((error) => {
      app.log.error({ err: error }, '[backfill:safety] one-shot backfill failed')
    })
  } catch (error) {
    app.log.error({ err: error }, 'Failed to start server')
    await prisma.$disconnect()
    process.exit(1)
  }
}

void start()
