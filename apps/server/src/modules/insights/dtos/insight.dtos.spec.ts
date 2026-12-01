import { describe, it, expect } from 'vitest'
import Fastify from 'fastify'
import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox'
import { type Models } from '@tides/models'
import '../../../core/typebox/register-formats'
import { GetActiveInsightsDto, GetInsightByMoodEntryDto } from './insight.dtos'

const INSIGHT: Models.InsightItem = {
  id: 'row-1',
  userId: 'user-1',
  moodEntryId: null,
  cadence: 'daily',
  source: 'canned',
  locale: 'en',
  title: '',
  body: 'A steady day.',
  createdAt: '2026-08-26T09:00:00.000Z',
}

const respondWith = async (body: unknown) => {
  const app = Fastify().withTypeProvider<TypeBoxTypeProvider>()
  app.get('/active', { schema: GetActiveInsightsDto }, async (_request, reply) => {
    reply.code(200).send(body as never)
  })
  const response = await app.inject({ method: 'GET', url: '/active' })
  await app.close()
  return response
}

describe('[GetActiveInsightsDto]', () => {
  it('Given no room sky asked for, should serialise the bare array every shipped client reads', async () => {
    const response = await respondWith([INSIGHT])

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual([INSIGHT])
  })

  it('Given a room under one sky, should serialise the envelope with its condition and share', async () => {
    const response = await respondWith({
      items: [INSIGHT],
      roomSky: { condition: 'clear', share: 'most', computedAt: '2026-08-26T21:00:00.000Z' },
    })

    expect(response.json()).toEqual({
      items: [INSIGHT],
      roomSky: { condition: 'clear', share: 'most', computedAt: '2026-08-26T21:00:00.000Z' },
    })
  })

  it('Given a scattered room, should omit the share rather than serialise a null one', async () => {
    const response = await respondWith({
      items: [],
      roomSky: { condition: 'scattered', computedAt: '2026-08-26T21:00:00.000Z' },
    })

    expect(response.json().roomSky).toEqual({
      condition: 'scattered',
      computedAt: '2026-08-26T21:00:00.000Z',
    })
  })

  it('Given no room sky today, should serialise an explicit null the client reads as absence', async () => {
    const response = await respondWith({ items: [INSIGHT], roomSky: null })

    expect(response.json()).toEqual({ items: [INSIGHT], roomSky: null })
  })

  it('Given the query schema, should coerce the flag and keep it optional for old clients', async () => {
    const seen: unknown[] = []
    const app = Fastify().withTypeProvider<TypeBoxTypeProvider>()
    app.get('/active', { schema: GetActiveInsightsDto }, async (request, reply) => {
      const query = request.query as { withRoomSky?: boolean; withPatternCards?: boolean }
      seen.push([query.withRoomSky, query.withPatternCards])
      reply.code(200).send([])
    })

    await app.inject({ method: 'GET', url: '/active?withRoomSky=true&withPatternCards=true' })
    await app.inject({ method: 'GET', url: '/active' })
    await app.close()

    expect(seen).toEqual([[true, true], [undefined, undefined]])
  })
})

describe('[GetInsightByMoodEntryDto]', () => {
  const READING_INSIGHT: Models.InsightItem = {
    ...INSIGHT,
    moodEntryId: 'entry-1',
    source: 'ai',
    body: 'Un párrafo.\n\n¿Una pregunta?',
    reading: {
      version: 1,
      paragraphs: ['Un párrafo.'],
      echo: { text: 'Una frase.', moodEntryId: 'entry-0', localDayKey: '2026-10-06', lead: 'Hace dos semanas.', after: 1 },
      question: '¿Una pregunta?',
      care: false,
    },
  }

  const serve = async (body: unknown) => {
    const app = Fastify().withTypeProvider<TypeBoxTypeProvider>()
    app.get('/by-entry', { schema: GetInsightByMoodEntryDto }, async (_request, reply) => {
      reply.code(200).send(body as never)
    })
    const response = await app.inject({ method: 'GET', url: '/by-entry?moodEntryId=entry-1' })
    await app.close()
    return response
  }

  it('Given a daily reading, should serialise its parts beside the composed body', async () => {
    expect((await serve(READING_INSIGHT)).json()).toEqual(READING_INSIGHT)
  })

  it('Given a reading with no echo and no question, should serialise the nulls rather than drop them', async () => {
    const quiet = { ...READING_INSIGHT, reading: { ...READING_INSIGHT.reading!, echo: null, question: null, care: true } }

    expect((await serve(quiet)).json().reading).toEqual({
      version: 1,
      paragraphs: ['Un párrafo.'],
      echo: null,
      question: null,
      care: true,
    })
  })

  it('Given an item with no reading, should serialise what every shipped client already reads', async () => {
    expect((await serve(INSIGHT)).json()).toEqual(INSIGHT)
  })
})
