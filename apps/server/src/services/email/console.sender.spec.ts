import { Writable } from 'node:stream'
import Fastify from 'fastify'
import { describe, expect, it } from 'vitest'
import { LOG_REDACTION } from '../../server/api-logger/api-logger'
import { createConsoleEmailSender } from './console.sender'

const SIGN_IN_CODE = '482913'

const captureSentEmail = async (): Promise<string> => {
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
  await createConsoleEmailSender(app.log).send({
    to: 'someone@tides.test',
    subject: 'Your Tides code',
    text: `Your code is ${SIGN_IN_CODE}.`,
  })
  return lines.join('')
}

describe('[createConsoleEmailSender]', () => {
  it('Given a sign-in code, should leave it readable through the redacting server logger', async () => {
    const line = await captureSentEmail()

    expect(line).toContain(SIGN_IN_CODE)
    expect(line).not.toContain(LOG_REDACTION.censor)
  })
})
