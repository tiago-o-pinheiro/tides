import { describe, expect, it, vi } from 'vitest'

const calls = vi.hoisted(() => ({ log: [] as string[] }))

vi.mock('react-native-reanimated', () => {
  const make = (log: string[]) => {
    const node: Record<string, (...args: unknown[]) => unknown> = {}
    for (const name of ['duration', 'delay', 'easing', 'withInitialValues']) {
      node[name] = (...args: unknown[]) => {
        log.push(`${name}:${JSON.stringify(args)}`)
        return node
      }
    }
    return node
  }
  const entry = (kind: string) =>
    new Proxy({}, { get: (_t, name) => (name === 'duration' ? (...args: unknown[]) => { calls.log = [kind]; calls.log.push(`duration:${JSON.stringify(args)}`); return make(calls.log) } : undefined) })
  return {
    FadeIn: entry('fade-in'),
    FadeOut: { duration: () => make([]) },
    FadeInDown: entry('fade-in-down'),
    Easing: { bezier: () => () => 0 },
  }
})

import { sharePillMotion } from './share-pill-motion'

describe('[sharePillMotion]', () => {
  it('Given motion, should rise from the reveal offset', () => {
    sharePillMotion()
    expect(calls.log).toContain('fade-in-down')
    expect(calls.log.some((entry) => entry.startsWith('withInitialValues') && entry.includes('translateY'))).toBe(true)
  })

  it('Given the pill, should keep its quiet fade-out on leaving', () => {
    const motion = sharePillMotion()
    expect(motion.exiting).toBeDefined()
  })
})
