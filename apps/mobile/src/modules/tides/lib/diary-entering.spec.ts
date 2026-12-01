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

import { ENTRANCE_WINDOW_MS, diaryRowEntering } from './diary-entering'

describe('[diaryRowEntering]', () => {
  it('Given the window is open, should stagger the first eight rows by 60ms after a 120ms beat and rise six points', () => {
    expect(diaryRowEntering({ index: 3, entranceOpen: true, reduceMotion: false })).toBeDefined()
    expect(calls.log).toContain('delay:[300]')
    expect(calls.log).toContain('fade-in-down')
    expect(calls.log.some((entry) => entry.startsWith('withInitialValues'))).toBe(true)
  })

  it('Given the eighth row or later, should have no entering', () => {
    expect(diaryRowEntering({ index: 8, entranceOpen: true, reduceMotion: false })).toBeUndefined()
  })

  it('Given the window has closed, should have no entering', () => {
    expect(diaryRowEntering({ index: 0, entranceOpen: false, reduceMotion: false })).toBeUndefined()
  })

  it('Given reduce motion, should fade plainly with no delay and no translate', () => {
    expect(diaryRowEntering({ index: 5, entranceOpen: true, reduceMotion: true })).toBeDefined()
    expect(calls.log).toContain('fade-in')
    expect(calls.log.some((entry) => entry.startsWith('delay') || entry.startsWith('withInitialValues'))).toBe(false)
  })

  it('Given the first viewport, should close the window after the last staggered row has finished', () => {
    expect(ENTRANCE_WINDOW_MS).toBe(120 + 8 * 60 + 220)
  })
})
