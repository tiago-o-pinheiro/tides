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
    FadeInDown: entry('fade-in-down'),
    Easing: { bezier: () => () => 0 },
  }
})

import { popupBodyIdentityEntering, popupBodyProseEntering } from './popup-body-entering'

describe('[popupBodyEntering]', () => {
  it('Given motion, should rise from the reveal offset', () => {
    popupBodyIdentityEntering(false)
    expect(calls.log).toContain('fade-in-down')
    expect(calls.log.some((entry) => entry.startsWith('withInitialValues') && entry.includes('translateY'))).toBe(true)
    expect(calls.log).toContain('delay:[120]')
  })

  it('Given the prose, should rise after the step delay', () => {
    popupBodyProseEntering(false)
    expect(calls.log).toContain('fade-in-down')
    expect(calls.log.some((entry) => entry.startsWith('withInitialValues') && entry.includes('translateY'))).toBe(true)
  })

  it('Given reduce motion, should fade plainly with no translate', () => {
    popupBodyIdentityEntering(true)
    expect(calls.log).toContain('fade-in')
    expect(calls.log.some((entry) => entry.startsWith('withInitialValues'))).toBe(false)
  })
})
