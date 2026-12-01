import { Writable } from 'node:stream'
import Fastify from 'fastify'
import { describe, expect, it } from 'vitest'
import { LOG_REDACTION, LOG_SERIALIZERS, buildLoggerOptions } from './api-logger'

const DREAM = 'I am standing in a house I do not know and every door opens onto the sea'

const captureLines = (record: Record<string, unknown>): string => {
  const lines: string[] = []
  const stream = new Writable({
    write(chunk, _encoding, callback) {
      lines.push(String(chunk))
      callback()
    },
  })
  const app = Fastify({
    logger: { level: 'info', redact: { ...LOG_REDACTION, paths: [...LOG_REDACTION.paths] }, stream },
  })
  app.log.info(record, 'probe')
  return lines.join('')
}

describe('[api-logger] dream text never reaches a log line', () => {
  it('Given a top-level text field, should censor it', () => {
    expect(captureLines({ text: DREAM })).not.toContain(DREAM)
  })

  it('Given a request body carrying a dream, should censor its text', () => {
    expect(captureLines({ body: { text: DREAM } })).not.toContain(DREAM)
    expect(captureLines({ req: { body: { text: DREAM } } })).not.toContain(DREAM)
  })

  it('Given a dream nested three objects deep, should still censor its text', () => {
    expect(captureLines({ req: { body: { dream: { text: DREAM } } } })).not.toContain(DREAM)
  })

  it('Given a censored field, should keep the key and the rest of the record', () => {
    const line = captureLines({ body: { text: DREAM, moodSlot: 2 } })
    expect(line).toContain('"text":"[redacted]"')
    expect(line).toContain('"moodSlot":2')
  })

  it('Given the server logger options, should carry the redaction in every environment', () => {
    const options = buildLoggerOptions() as { redact?: { paths: string[] } }
    expect(options.redact?.paths).toEqual([...LOG_REDACTION.paths])
  })
})

describe('[api-logger] private route ids never reach a request log line', () => {
  const requestLogFor = async (url: string): Promise<string> => {
    const lines: string[] = []
    const stream = new Writable({
      write(chunk, _encoding, callback) {
        lines.push(String(chunk))
        callback()
      },
    })
    const app = Fastify({
      logger: {
        level: 'info',
        redact: { ...LOG_REDACTION, paths: [...LOG_REDACTION.paths] },
        serializers: LOG_SERIALIZERS,
        stream,
      },
    })
    app.all('/*', async () => ({}))
    await app.inject({ method: 'PUT', url })
    await app.close()
    return lines.join('')
  }

  it('Given a pin or dismiss request, should log the route with the id redacted', async () => {
    const log = await requestLogFor('/essays/the-room-after-rain/pin')

    expect(log).not.toContain('the-room-after-rain')
    expect(log).toContain('/essays/:id/pin')
  })

  it('Given a dismiss request with a query, should keep the query and drop the id', async () => {
    const log = await requestLogFor('/essays/noticing-now/dismiss?x=1')

    expect(log).not.toContain('noticing-now')
    expect(log).toContain('/essays/:id/dismiss?x=1')
  })

  it('Given a dream edit request, should log the route without its dream id', async () => {
    const log = await requestLogFor('/dreams/dream-123?day=2026-10-15')

    expect(log).not.toContain('dream-123')
    expect(log).toContain('/dreams/:id?day=2026-10-15')
  })

  it('Given a paged request, should log the cursor redacted and the other params intact', async () => {
    const cursor = Buffer.from('{"userId":"u1"}').toString('base64url')
    const log = await requestLogFor(`/dreams?limit=20&cursor=${cursor}&locale=en`)

    expect(log).not.toContain(cursor)
    expect(log).toContain('/dreams?limit=20&cursor=[redacted]&locale=en')
  })

  it('Given any other request, should log its url untouched', async () => {
    const log = await requestLogFor('/essays/state')

    expect(log).toContain('/essays/state')
  })

  it('Given the server logger options, should carry the serializer in every environment', () => {
    const options = buildLoggerOptions() as { serializers?: unknown }

    expect(options.serializers).toBe(LOG_SERIALIZERS)
  })
})

describe('[api-logger] err serializer', () => {
  const REFLECTION = 'I could not tell my sister that I was afraid of the sea'

  class PrismaClientValidationError extends Error {
    override name = 'PrismaClientValidationError'
    clientVersion = '5.22.0'
  }

  class PrismaClientKnownRequestError extends Error {
    override name = 'PrismaClientKnownRequestError'
    code = 'P2002'
    clientVersion = '5.22.0'
    meta = { modelName: 'MoodEntry', target: ['userId', 'capturedAt'], detail: REFLECTION }
  }

  it('Given a validation error carrying a reflection, should leave no trace of it, stack included', () => {
    const error = new PrismaClientValidationError(`Invalid invocation: data: { reflection: "${REFLECTION}" }`)

    const serialized = LOG_SERIALIZERS.err(error)

    expect(JSON.stringify(serialized)).not.toContain(REFLECTION)
    expect(serialized).toMatchObject({ type: 'PrismaClientValidationError', message: '[redacted]', clientVersion: '5.22.0' })
    expect(String((serialized as { stack?: string }).stack).split('\n')[0]).toBe('PrismaClientValidationError')
  })

  it('Given a known request error, should keep its code and field names only', () => {
    const error = new PrismaClientKnownRequestError(`Unique constraint failed on ${REFLECTION}`)

    const serialized = LOG_SERIALIZERS.err(error)

    expect(serialized).toMatchObject({ code: 'P2002', modelName: 'MoodEntry', target: ['userId', 'capturedAt'] })
    expect(JSON.stringify(serialized)).not.toContain(REFLECTION)
  })

  it('Given a plain Error, should serialize it as pino does', () => {
    const serialized = LOG_SERIALIZERS.err(new Error('boom')) as { type: string; message: string; stack: string }

    expect(serialized.type).toBe('Error')
    expect(serialized.message).toBe('boom')
    expect(serialized.stack).toContain('boom')
  })
})
