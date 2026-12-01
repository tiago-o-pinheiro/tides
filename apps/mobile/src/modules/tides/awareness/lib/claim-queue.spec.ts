import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { createClaimQueue } from './claim-queue'

const VIEW = (marker: string): Models.AwarenessView => ({
  impressions: [],
  setAside: [],
  echoes: { key: marker },
  enabled: true,
  consent: 'granted',
  offerable: true,
})

const deferred = () => {
  let resolve!: (view: Models.AwarenessView) => void
  let reject!: (error: unknown) => void
  const promise = new Promise<Models.AwarenessView>((onResolve, onReject) => {
    resolve = onResolve
    reject = onReject
  })
  return { promise, resolve, reject }
}

describe('[createClaimQueue]', () => {
  it('Given two claims in a row, should send the second only after the first answered', async () => {
    const queue = createClaimQueue()
    const order: string[] = []
    const first = deferred()

    const a = queue.enqueue({
      send: () => {
        order.push('send-a')
        return first.promise
      },
      onApplied: () => order.push('apply-a'),
    })
    const b = queue.enqueue({
      send: () => {
        order.push('send-b')
        return Promise.resolve(VIEW('b'))
      },
      onApplied: () => order.push('apply-b'),
    })

    await Promise.resolve()
    expect(order).toEqual(['send-a'])

    first.resolve(VIEW('a'))
    await Promise.all([a, b])

    expect(order).toEqual(['send-a', 'apply-a', 'send-b', 'apply-b'])
  })

  it('Given claims still waiting behind it, should not call an answer drained', async () => {
    const queue = createClaimQueue()
    const first = deferred()

    const a = queue.enqueue({ send: () => first.promise, onApplied: () => {} })
    const b = queue.enqueue({ send: () => Promise.resolve(VIEW('b')), onApplied: () => {} })
    first.resolve(VIEW('a'))

    expect(await a).toMatchObject({ kind: 'applied', drained: false })
    expect(await b).toMatchObject({ kind: 'applied', drained: true })
  })

  it('Given a failed request, should answer failed without applying anything', async () => {
    const queue = createClaimQueue()
    const applied: string[] = []

    const outcome = await queue.enqueue({
      send: () => Promise.reject(new Error('offline')),
      onApplied: () => applied.push('applied'),
    })

    expect(outcome).toEqual({ kind: 'failed' })
    expect(applied).toEqual([])
  })

  it('Given a failure, should let the next claim through', async () => {
    const queue = createClaimQueue()
    const failing = queue.enqueue({ send: () => Promise.reject(new Error('x')), onApplied: () => {} })
    const next = queue.enqueue({ send: () => Promise.resolve(VIEW('next')), onApplied: () => {} })

    expect(await failing).toEqual({ kind: 'failed' })
    expect(await next).toMatchObject({ kind: 'applied', drained: true })
  })

  it('Given the answer, should hand the returned view to the applier before resolving', async () => {
    const queue = createClaimQueue()
    const seen: Models.AwarenessView[] = []

    const outcome = await queue.enqueue({
      send: () => Promise.resolve(VIEW('z')),
      onApplied: (view) => seen.push(view),
    })

    expect(seen).toEqual([VIEW('z')])
    expect(outcome).toMatchObject({ kind: 'applied', view: VIEW('z') })
  })
})
