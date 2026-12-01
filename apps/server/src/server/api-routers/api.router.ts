import type { FastifyPluginCallback } from 'fastify'
import { adminRouter } from '../../modules/admin/routers/admin.router'
import { authRouter } from '../../modules/auth/routers/auth.router'
import { billingRouter } from '../../modules/billing/routers/billing.router'
import { moodEntryRouter } from '../../modules/mood-entry/routers/mood-entry.router'
import { dreamEntryRouter } from '../../modules/dream-entry/routers/dream-entry.router'
import { echoesRouter } from '../../modules/echoes/routers/echoes.router'
import { essaysRouter } from '../../modules/essays/routers/essays.router'
import { dayPageRouter } from '../../modules/day-page/routers/day-page.router'
import { labelsRouter } from '../../modules/day-page/routers/labels.router'
import { threadsRouter } from '../../modules/day-page/routers/threads.router'
import { userRouter } from '../../modules/user/routers/user.router'
import { insightRouter } from '../../modules/insights/routers/insight.router'
import { awarenessRouter } from '../../modules/awareness/routers/awareness.router'
import { weeklySkyImageRouter } from '../../modules/weekly-sky-image/routers/weekly-sky-image.router'
import { voiceRouter } from '../../modules/voice/routers/voice.router'
import { questionsRouter } from '../../modules/questions/routers/questions.router'

export const apiRouter: FastifyPluginCallback = (app, _opts, done) => {
  app.register(authRouter, { prefix: '/auth' })
  app.register(moodEntryRouter, { prefix: '/mood-entries' })
  app.register(dayPageRouter, { prefix: '/mood-entries' })
  app.register(labelsRouter, { prefix: '/labels' })
  app.register(threadsRouter, { prefix: '/threads' })
  app.register(echoesRouter, { prefix: '/echoes' })
  app.register(dreamEntryRouter, { prefix: '/dreams' })
  app.register(essaysRouter, { prefix: '/essays' })
  app.register(userRouter, { prefix: '/me' })
  app.register(insightRouter, { prefix: '/insights' })
  app.register(questionsRouter, { prefix: '/questions' })
  app.register(voiceRouter, { prefix: '/voice' })
  app.register(awarenessRouter, { prefix: '/awareness' })
  app.register(billingRouter, { prefix: '/webhooks/revenuecat' })
  app.register(weeklySkyImageRouter, { prefix: '/sky-images' })
  app.register(adminRouter, { prefix: '/admin' })
  done()
}
