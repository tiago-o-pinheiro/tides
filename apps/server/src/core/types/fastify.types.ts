import type { FastifyReply, FastifyRequest, FastifySchema, RouteGenericInterface } from 'fastify'
import type { Static, TSchema } from '@sinclair/typebox'
import type { ClientCapabilities } from '../client-capability/client-capability'

declare module 'fastify' {
  interface FastifyRequest {
    user: { id: string }
    clientCapabilities: ClientCapabilities
  }
}

type SchemaSlot<S, K extends string> = K extends keyof S
  ? S[K] extends TSchema
    ? Static<S[K]>
    : never
  : unknown

type ResponseSchema<S> = S extends { response: infer R }
  ? R extends Record<number, TSchema>
    ? Static<R[keyof R & number]>
    : unknown
  : unknown

export type FastifyHandlerSchema<TDto extends FastifySchema> = {
  Body: SchemaSlot<TDto, 'body'>
  Querystring: SchemaSlot<TDto, 'querystring'>
  Params: SchemaSlot<TDto, 'params'>
  Headers: SchemaSlot<TDto, 'headers'>
  Reply: ResponseSchema<TDto>
}

export type FastifyHandler<TDto extends FastifySchema> = (
  request: FastifyRequest<FastifyHandlerSchema<TDto> & RouteGenericInterface>,
  reply: FastifyReply,
) => Promise<void>
