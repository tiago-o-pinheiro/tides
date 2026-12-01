import { FormatRegistry } from '@sinclair/typebox'

// Side-effect-on-import module: any code path that calls `Value.Encode`/
// `Value.Decode` against a schema using `format: 'date-time' | 'date' | 'email'`
// needs these registered first — Fastify route validation gets this for free
// via `buildServer()`, but standalone scripts (seed/backfill) that call
// use-cases directly do not boot the server and must import this explicitly.
const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))
FormatRegistry.Set('date', (value) => ISO_DATE.test(value))
FormatRegistry.Set('email', (value) => EMAIL.test(value))
