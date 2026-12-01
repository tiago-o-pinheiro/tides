import type { FastifyPluginCallback } from 'fastify'
import { VOICE_LIMITS } from '@tides/models'
import { authMiddleware } from '../../../services/auth/auth.middleware'
import { TranscribeVoiceDto } from '../dtos/voice.dtos'
import { VoiceHandler } from '../handlers/voice.handler'

const AUDIO_CONTENT_TYPE = /^audio\/.+/

export const voiceRouter: FastifyPluginCallback = (app, _opts, done) => {
  app.addHook('onRequest', authMiddleware)
  app.addContentTypeParser(AUDIO_CONTENT_TYPE, { parseAs: 'buffer' }, (_request, body, parsed) => {
    parsed(null, body)
  })
  const handler = new VoiceHandler()
  app.post(
    '/transcriptions',
    {
      schema: TranscribeVoiceDto,
      bodyLimit: VOICE_LIMITS.maxBytes,
      config: { rateLimit: { max: 10, timeWindow: '1 minute' } },
    },
    handler.transcribe,
  )
  done()
}
