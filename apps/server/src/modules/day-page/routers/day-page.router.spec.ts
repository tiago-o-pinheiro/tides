import Fastify from 'fastify'
import { describe, expect, it } from 'vitest'
import { dayPageRouter } from './day-page.router'
import { labelsRouter } from './labels.router'
import { threadsRouter } from './threads.router'

describe('[day-page routers]', () => {
  it.each([
    ['dayPageRouter', dayPageRouter, '/mood-entries'],
    ['labelsRouter', labelsRouter, '/labels'],
    ['threadsRouter', threadsRouter, '/threads'],
  ])('Given %s with no routes yet, should answer 404 under its prefix', async (_name, router, prefix) => {
    const app = Fastify()
    app.register(router, { prefix })
    await app.ready()
    const response = await app.inject({ method: 'GET', url: `${prefix}/anything` })
    expect(response.statusCode).toBe(404)
    await app.close()
  })
})
