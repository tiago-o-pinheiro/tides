import { type Models } from '@tides/models'

export type ClaimOutcome =
  | { kind: 'failed' }
  | { kind: 'applied'; view: Models.AwarenessView; drained: boolean }

type ClaimRequest = {
  send: () => Promise<Models.AwarenessView>
  onApplied: (view: Models.AwarenessView) => void
}

export type ClaimQueue = {
  enqueue: (request: ClaimRequest) => Promise<ClaimOutcome>
}

export const createClaimQueue = (signal?: AbortSignal): ClaimQueue => {
  let tail: Promise<unknown> = Promise.resolve()
  let waiting = 0

  const enqueue = (request: ClaimRequest): Promise<ClaimOutcome> => {
    if (signal?.aborted) return Promise.resolve({ kind: 'failed' })
    waiting += 1
    const execution = tail.then(async (): Promise<ClaimOutcome> => {
      if (signal?.aborted) return { kind: 'failed' }
      try {
        const view = await request.send()
        if (signal?.aborted) return { kind: 'failed' }
        request.onApplied(view)
        return { kind: 'applied', view, drained: false }
      } catch {
        return { kind: 'failed' }
      }
    })
    let stopListening = () => {}
    const cancellation = new Promise<ClaimOutcome>((resolve) => {
      if (!signal) return
      const cancel = () => resolve({ kind: 'failed' })
      signal.addEventListener('abort', cancel, { once: true })
      stopListening = () => signal.removeEventListener('abort', cancel)
    })
    const outcome = Promise.race([execution, cancellation]).then((result): ClaimOutcome => {
      stopListening()
      waiting -= 1
      return result.kind === 'applied' ? { ...result, drained: waiting === 0 } : result
    })
    tail = outcome
    return outcome
  }

  return { enqueue }
}
